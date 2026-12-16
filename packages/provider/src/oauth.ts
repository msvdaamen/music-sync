/**
 * Connecting a user's music service account with OAuth 2.0 (authorization code
 * flow with PKCE). This is separate from signing in to Music Sync: the app only
 * keeps the tokens so it can read and write the user's library on their behalf.
 */

/** The app's credentials for one service, from its developer dashboard. */
export interface OAuthClientConfig {
  clientId: string;
  clientSecret: string;
}

export interface OAuthTokens {
  accessToken: string;
  /** `null` when the service didn't send one (on refresh: keep the old one). */
  refreshToken: string | null;
  /** When the access token stops working; `null` if the service didn't say. */
  expiresAt: Date | null;
  /** The scopes granted, space separated; `null` if the service didn't say. */
  scope: string | null;
}

/** The user's account on the service. */
export interface ProviderAccount {
  id: string;
  name: string | null;
}

/** Thrown when the user has to connect again, e.g. after revoking the app's access. */
export class OAuthGrantError extends Error {
  override name = 'OAuthGrantError';
}

export interface OAuthClient {
  /** Where to send the user to approve access. */
  authorizationUrl(input: { redirectUri: string; state: string; codeChallenge: string }): string;
  /** Trades the code from the callback for tokens. */
  exchangeCode(input: {
    redirectUri: string;
    code: string;
    codeVerifier: string;
  }): Promise<OAuthTokens>;
  /**
   * Gets a new access token. Throws `OAuthGrantError` when the refresh token is no
   * longer valid. Must time out: the API holds a database lock while it waits.
   */
  refresh(refreshToken: string): Promise<OAuthTokens>;
  getAccount(accessToken: string): Promise<ProviderAccount>;
}
