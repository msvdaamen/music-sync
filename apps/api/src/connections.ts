import { env } from 'cloudflare:workers';
import { OAuthGrantError } from '@music-sync/provider';
import type { OAuthClient, ProviderCredentials, ProviderId } from '@music-sync/provider';
import { and, eq } from 'drizzle-orm';
import { codeChallenge, decrypt, DecryptionError, encrypt, randomString } from './crypto.ts';
import type { Db } from './db/index.ts';
import { providerConnection } from './db/schema.ts';

/**
 * Connecting a user's music service accounts (OAuth 2.0 authorization code flow
 * with PKCE), and handing out their access tokens to the provider packages.
 * This is not sign-in: the user is already signed in to Music Sync (Better Auth),
 * and the tokens only let the API call the service for them.
 *
 * 1. `connections.connect` (oRPC) calls `startConnection`: it returns the
 *    service's authorize URL and sets a short-lived cookie holding the state,
 *    the PKCE verifier and the user's id, encrypted.
 * 2. The service sends the user back to `/api/connections/<provider>/callback`
 *    (src/index.ts), where `finishConnection` checks the cookie against the
 *    query and the session, trades the code for tokens and stores them
 *    encrypted in `provider_connection`.
 * 3. Procedures that call a service use `getCredentials`, which refreshes an
 *    expired access token first.
 */

export type ConnectionErrorCode = 'not_connected' | 'reconnect_required';

export class ConnectionError extends Error {
  override name = 'ConnectionError';
  constructor(
    readonly code: ConnectionErrorCode,
    readonly provider: ProviderId,
  ) {
    super(
      code === 'not_connected'
        ? `${provider} is not connected`
        : `${provider} access was revoked or expired; connect it again`,
    );
  }
}

/** Where the callback sends the user back to, in the web app. */
const RETURN_PATH = '/profile';
const STATE_COOKIE = 'music_sync_connect';
const STATE_COOKIE_PATH = '/api/connections';
const STATE_MAX_AGE_SECONDS = 10 * 60;
/** Refresh access tokens this long before they expire, so they don't expire mid-request. */
const EXPIRY_MARGIN_MS = 60 * 1000;

interface ConnectState {
  provider: ProviderId;
  userId: string;
  state: string;
  codeVerifier: string;
  expiresAt: number;
}

export function callbackPath(provider: ProviderId) {
  return `${STATE_COOKIE_PATH}/${provider}/callback`;
}

/** Must be registered as a redirect URI in the service's developer dashboard. */
function redirectUri(provider: ProviderId) {
  // The app's public origin; the API is served under it.
  return `${env.BETTER_AUTH_URL}${callbackPath(provider)}`;
}

/** Returns the URL to send the user to, and the `Set-Cookie` value to send with it. */
export async function startConnection(
  client: OAuthClient,
  provider: ProviderId,
  userId: string,
): Promise<{ url: string; cookie: string }> {
  const saved: ConnectState = {
    provider,
    userId,
    state: randomString(),
    codeVerifier: randomString(48),
    expiresAt: Date.now() + STATE_MAX_AGE_SECONDS * 1000,
  };
  const url = client.authorizationUrl({
    redirectUri: redirectUri(provider),
    state: saved.state,
    codeChallenge: await codeChallenge(saved.codeVerifier),
  });
  const value = await encrypt(
    env.CONNECTIONS_SECRET,
    'connect-state',
    JSON.stringify(saved),
    STATE_COOKIE,
  );
  return { url, cookie: stateCookie(value, STATE_MAX_AGE_SECONDS) };
}

/**
 * Handles the service's redirect back to the app. Always answers with a
 * redirect to the web app: `?connected=<provider>` on success, otherwise
 * `?connectError=<code>&provider=<provider>`.
 */
export async function finishConnection(input: {
  request: Request;
  db: Db;
  client: OAuthClient;
  provider: ProviderId;
  /** The signed-in user, or `null`. */
  userId: string | null;
}): Promise<Response> {
  const { request, db, client, provider, userId } = input;
  const query = new URL(request.url).searchParams;
  const fail = (code: string) => backToApp(new URLSearchParams({ connectError: code, provider }));

  const saved = await readState(request);
  // The cookie is missing or expired, the callback isn't for the flow this
  // browser started (CSRF), or the user signed out or switched in between.
  if (
    !saved ||
    saved.expiresAt < Date.now() ||
    saved.provider !== provider ||
    saved.state !== query.get('state') ||
    saved.userId !== userId
  ) {
    return fail('invalid_state');
  }

  const error = query.get('error');
  if (error) return fail(error === 'access_denied' ? 'access_denied' : 'failed');
  const code = query.get('code');
  if (!code) return fail('failed');

  try {
    const tokens = await client.exchangeCode({
      redirectUri: redirectUri(provider),
      code,
      codeVerifier: saved.codeVerifier,
    });
    const account = await client.getAccount(tokens.accessToken);
    const values = {
      accountId: account.id,
      accountName: account.name,
      accessToken: await encryptToken(tokens.accessToken, saved.userId, provider, 'access'),
      refreshToken: tokens.refreshToken
        ? await encryptToken(tokens.refreshToken, saved.userId, provider, 'refresh')
        : null,
      accessTokenExpiresAt: tokens.expiresAt,
      scope: tokens.scope,
    };
    // Connecting again replaces the tokens, and the account if it's a different one.
    await db
      .insert(providerConnection)
      .values({ userId: saved.userId, provider, ...values })
      .onConflictDoUpdate({
        target: [providerConnection.userId, providerConnection.provider],
        set: { ...values, updatedAt: new Date() },
      });
  } catch (cause) {
    console.error(`Connecting ${provider} failed`, cause);
    return fail('failed');
  }

  return backToApp(new URLSearchParams({ connected: provider }));
}

/**
 * The user's access token for a service, refreshed first when it has expired.
 * Throws `ConnectionError` when the service isn't connected, or the user has to
 * connect it again.
 */
export async function getCredentials(
  db: Db,
  client: OAuthClient,
  userId: string,
  provider: ProviderId,
): Promise<ProviderCredentials> {
  const connection = await db.query.providerConnection.findFirst({
    where: { userId, provider },
  });
  if (!connection) throw new ConnectionError('not_connected', provider);
  if (!isExpired(connection)) {
    return { accessToken: await decryptToken(connection.accessToken, userId, provider, 'access') };
  }

  // Lock the row while refreshing. A service can replace the refresh token each
  // time, so two requests must not use the same one; and the user may be connecting
  // another account right now, whose tokens this must not overwrite.
  return db.transaction(async (tx) => {
    const [locked] = await tx
      .select()
      .from(providerConnection)
      .where(and(eq(providerConnection.userId, userId), eq(providerConnection.provider, provider)))
      .for('update');
    // Look again: the row may have changed while this waited for the lock.
    if (!locked) throw new ConnectionError('not_connected', provider);
    if (!isExpired(locked)) {
      return { accessToken: await decryptToken(locked.accessToken, userId, provider, 'access') };
    }

    if (!locked.refreshToken) throw new ConnectionError('reconnect_required', provider);
    const refreshToken = await decryptToken(locked.refreshToken, userId, provider, 'refresh');
    const tokens = await client.refresh(refreshToken).catch((error: unknown) => {
      if (error instanceof OAuthGrantError) {
        throw new ConnectionError('reconnect_required', provider);
      }
      throw error;
    });
    await tx
      .update(providerConnection)
      .set({
        accessToken: await encryptToken(tokens.accessToken, userId, provider, 'access'),
        // Services may or may not replace the refresh token; keep the old one if not.
        ...(tokens.refreshToken && {
          refreshToken: await encryptToken(tokens.refreshToken, userId, provider, 'refresh'),
        }),
        accessTokenExpiresAt: tokens.expiresAt,
        ...(tokens.scope && { scope: tokens.scope }),
      })
      .where(eq(providerConnection.id, locked.id));
    return { accessToken: tokens.accessToken };
  });
}

function isExpired(connection: { accessTokenExpiresAt: Date | null }) {
  const expiresAt = connection.accessTokenExpiresAt?.getTime();
  return expiresAt !== undefined && expiresAt - Date.now() <= EXPIRY_MARGIN_MS;
}

export function listConnections(db: Db, userId: string) {
  return db.query.providerConnection.findMany({
    where: { userId },
    columns: { provider: true, accountName: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  });
}

/** Forgets the tokens. The user can also revoke the app's access in the service's settings. */
export async function deleteConnection(db: Db, userId: string, provider: ProviderId) {
  await db
    .delete(providerConnection)
    .where(and(eq(providerConnection.userId, userId), eq(providerConnection.provider, provider)));
}

// Tokens are bound to their user, service and kind, so a value copied to
// another row or column doesn't decrypt.
function encryptToken(token: string, userId: string, provider: ProviderId, kind: string) {
  return encrypt(env.CONNECTIONS_SECRET, 'provider-token', token, `${userId}:${provider}:${kind}`);
}

async function decryptToken(token: string, userId: string, provider: ProviderId, kind: string) {
  try {
    return await decrypt(
      env.CONNECTIONS_SECRET,
      'provider-token',
      token,
      `${userId}:${provider}:${kind}`,
    );
  } catch (error) {
    // CONNECTIONS_SECRET was changed: the stored tokens are lost.
    if (error instanceof DecryptionError) throw new ConnectionError('reconnect_required', provider);
    throw error;
  }
}

async function readState(request: Request): Promise<ConnectState | null> {
  const value = request.headers
    .get('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${STATE_COOKIE}=`))
    ?.slice(STATE_COOKIE.length + 1);
  if (!value) return null;
  try {
    return JSON.parse(
      await decrypt(env.CONNECTIONS_SECRET, 'connect-state', value, STATE_COOKIE),
    ) as ConnectState;
  } catch (error) {
    if (error instanceof DecryptionError) return null;
    throw error;
  }
}

function stateCookie(value: string, maxAge: number) {
  const secure = env.BETTER_AUTH_URL.startsWith('https:') ? '; Secure' : '';
  // Lax: the cookie must come along on the service's top-level redirect back.
  return `${STATE_COOKIE}=${value}; Path=${STATE_COOKIE_PATH}; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`;
}

function backToApp(search: URLSearchParams) {
  return new Response(null, {
    status: 302,
    headers: {
      location: `${RETURN_PATH}?${search}`,
      // The state is single use.
      'set-cookie': stateCookie('', 0),
      'cache-control': 'no-store',
    },
  });
}
