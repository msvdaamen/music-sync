import { OAuthGrantError } from '@music-sync/provider';
import type {
  MusicProvider,
  OAuthTokens,
  ProviderAccount,
  ProviderCredentials,
  ProviderId,
} from '@music-sync/provider';
import type { Db } from '../../core/db/client.ts';
import type { ProviderRegistry } from '../providers/provider-registry.ts';
import { ConnectionError } from './connections.errors.ts';
import type { ConnectionsRepository } from './connections.repository.ts';
import type { TokenCipher, TokenOwner } from './token-cipher.ts';

/** Refresh access tokens this long before they expire, so they don't expire mid-request. */
const EXPIRY_MARGIN_MS = 60 * 1000;

/** The music service accounts a user connected, and calling those services for them. */
export class ConnectionsService {
  constructor(
    private readonly db: Db,
    private readonly connectionsRepository: ConnectionsRepository,
    private readonly providerRegistry: ProviderRegistry,
    private readonly tokenCipher: TokenCipher,
  ) {}

  list(userId: string) {
    return this.connectionsRepository.listByUser(userId);
  }

  /** Forgets the tokens. The user can also revoke the app's access in the service's settings. */
  async disconnect(userId: string, provider: ProviderId) {
    await this.connectionsRepository.delete(userId, provider);
  }

  /** Stores the account and tokens from connecting a service. */
  async save(owner: TokenOwner, account: ProviderAccount, tokens: OAuthTokens) {
    await this.connectionsRepository.upsert(owner.userId, owner.provider, {
      accountId: account.id,
      accountName: account.name,
      accessToken: await this.tokenCipher.encrypt(tokens.accessToken, owner, 'access'),
      refreshToken: tokens.refreshToken
        ? await this.tokenCipher.encrypt(tokens.refreshToken, owner, 'refresh')
        : null,
      accessTokenExpiresAt: tokens.expiresAt,
      scope: tokens.scope,
    });
  }

  /**
   * The music service, called as the user. Throws `ConnectionError` when they
   * haven't connected it, or have to connect it again.
   */
  async getProvider(userId: string, provider: ProviderId): Promise<MusicProvider> {
    const credentials = await this.getCredentials({ userId, provider });
    return this.providerRegistry.create(provider, credentials);
  }

  /** The user's access token, refreshed first when it has expired. */
  private async getCredentials(owner: TokenOwner): Promise<ProviderCredentials> {
    const { userId, provider } = owner;
    const connection = await this.connectionsRepository.find(userId, provider);
    if (!connection) throw new ConnectionError('not_connected', provider);
    if (!isExpired(connection)) {
      return {
        accessToken: await this.tokenCipher.decrypt(connection.accessToken, owner, 'access'),
      };
    }
    return this.refreshCredentials(owner);
  }

  /**
   * Locks the connection while refreshing. A service can replace the refresh token
   * each time, so two requests must not use the same one; and the user may be
   * connecting another account right now, whose tokens this must not overwrite.
   */
  private refreshCredentials(owner: TokenOwner): Promise<ProviderCredentials> {
    const { userId, provider } = owner;
    return this.db.transaction(async (tx) => {
      const connection = await this.connectionsRepository.findForUpdate(userId, provider, tx);
      // Look again: it may have changed while this waited for the lock.
      if (!connection) throw new ConnectionError('not_connected', provider);
      if (!isExpired(connection)) {
        return {
          accessToken: await this.tokenCipher.decrypt(connection.accessToken, owner, 'access'),
        };
      }

      if (!connection.refreshToken) throw new ConnectionError('reconnect_required', provider);
      const tokens = await this.requestNewTokens(
        provider,
        await this.tokenCipher.decrypt(connection.refreshToken, owner, 'refresh'),
      );
      await this.connectionsRepository.update(
        connection.id,
        {
          accessToken: await this.tokenCipher.encrypt(tokens.accessToken, owner, 'access'),
          // Services may or may not replace the refresh token; keep the old one if not.
          ...(tokens.refreshToken && {
            refreshToken: await this.tokenCipher.encrypt(tokens.refreshToken, owner, 'refresh'),
          }),
          accessTokenExpiresAt: tokens.expiresAt,
          ...(tokens.scope && { scope: tokens.scope }),
        },
        tx,
      );
      return { accessToken: tokens.accessToken };
    });
  }

  private async requestNewTokens(provider: ProviderId, refreshToken: string) {
    const client = this.providerRegistry.findOAuthClient(provider);
    if (!client) throw new Error(`${provider} can't be connected yet`);
    try {
      return await client.refresh(refreshToken);
    } catch (error) {
      if (error instanceof OAuthGrantError) {
        throw new ConnectionError('reconnect_required', provider);
      }
      throw error;
    }
  }
}

function isExpired(connection: { accessTokenExpiresAt: Date | null }) {
  const expiresAt = connection.accessTokenExpiresAt?.getTime();
  return expiresAt !== undefined && expiresAt - Date.now() <= EXPIRY_MARGIN_MS;
}
