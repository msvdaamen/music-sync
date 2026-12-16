import type { ProviderId } from '@music-sync/provider';
import { type Cipher, codeChallenge, DecryptionError, randomString } from '../../core/crypto.ts';
import { BadRequestError } from '../../core/errors.ts';
import type { ProviderRegistry } from '../providers/provider-registry.ts';
import { callbackPath } from './connections.paths.ts';
import type { ConnectionsService } from './connections.service.ts';

/** How long the user has to approve the connection at the service. */
export const CONNECT_TIMEOUT_SECONDS = 10 * 60;

/** Binds the encrypted state to its use. */
const STATE_CONTEXT = 'music_sync_connect';

interface ConnectState {
  provider: ProviderId;
  userId: string;
  state: string;
  codeVerifier: string;
  expiresAt: number;
}

/** The result of `finish`. The web app shows a message for each error (`?connectError=`). */
export type ConnectOutcome = 'connected' | 'invalid_state' | 'access_denied' | 'failed';

/**
 * Connecting a user's music service account: the OAuth 2.0 authorization code flow
 * with PKCE. This is not sign-in: the user is already signed in to Music Sync
 * (Better Auth), and the tokens only let the API call the service for them.
 *
 * 1. `start` gives the service's authorize URL, and a sealed state (the state, the
 *    PKCE verifier and the user's id, encrypted) for the browser to keep in a cookie.
 * 2. The service sends the user back to the callback route
 *    (connect-callback.handler.ts), and `finish` checks the sealed state against the
 *    query and the session, trades the code for tokens and stores them.
 */
export class ConnectFlowService {
  constructor(
    private readonly connectionsService: ConnectionsService,
    private readonly providerRegistry: ProviderRegistry,
    private readonly cipher: Cipher,
    /** The app's public origin; the API is served under it. */
    private readonly webUrl: string,
  ) {}

  canConnect(provider: ProviderId): boolean {
    return this.providerRegistry.findOAuthClient(provider) !== null;
  }

  async start(userId: string, provider: ProviderId): Promise<{ url: string; sealedState: string }> {
    const client = this.providerRegistry.findOAuthClient(provider);
    if (!client) throw new BadRequestError(`${provider} can't be connected yet`);

    const saved: ConnectState = {
      provider,
      userId,
      state: randomString(),
      codeVerifier: randomString(48),
      expiresAt: Date.now() + CONNECT_TIMEOUT_SECONDS * 1000,
    };
    return {
      url: client.authorizationUrl({
        redirectUri: this.redirectUri(provider),
        state: saved.state,
        codeChallenge: await codeChallenge(saved.codeVerifier),
      }),
      sealedState: await this.cipher.encrypt('connect-state', JSON.stringify(saved), STATE_CONTEXT),
    };
  }

  async finish(input: {
    provider: ProviderId;
    /** The signed-in user, or `null`. */
    userId: string | null;
    sealedState: string | null;
    /** What the service added to the callback URL. */
    query: { state: string | null; code: string | null; error: string | null };
  }): Promise<ConnectOutcome> {
    const { provider, userId, sealedState, query } = input;

    const saved = sealedState ? await this.openState(sealedState) : null;
    // The state is missing or expired, the callback isn't for the flow this browser
    // started (CSRF), or the user signed out or switched in between.
    if (
      !saved ||
      saved.expiresAt < Date.now() ||
      saved.provider !== provider ||
      saved.state !== query.state ||
      saved.userId !== userId
    ) {
      return 'invalid_state';
    }

    if (query.error) return query.error === 'access_denied' ? 'access_denied' : 'failed';
    const client = this.providerRegistry.findOAuthClient(provider);
    if (!query.code || !client) return 'failed';

    try {
      const tokens = await client.exchangeCode({
        redirectUri: this.redirectUri(provider),
        code: query.code,
        codeVerifier: saved.codeVerifier,
      });
      const account = await client.getAccount(tokens.accessToken);
      await this.connectionsService.save({ userId: saved.userId, provider }, account, tokens);
      return 'connected';
    } catch (cause) {
      console.error(`Connecting ${provider} failed`, cause);
      return 'failed';
    }
  }

  /** Must be registered as a redirect URI in the service's developer dashboard. */
  private redirectUri(provider: ProviderId) {
    return `${this.webUrl}${callbackPath(provider)}`;
  }

  private async openState(sealedState: string): Promise<ConnectState | null> {
    try {
      return JSON.parse(
        await this.cipher.decrypt('connect-state', sealedState, STATE_CONTEXT),
      ) as ConnectState;
    } catch (error) {
      if (error instanceof DecryptionError) return null;
      throw error;
    }
  }
}
