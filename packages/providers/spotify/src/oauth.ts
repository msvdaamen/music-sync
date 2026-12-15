import { OAuthGrantError } from '@music-sync/provider';
import type { OAuthClient, OAuthClientConfig, OAuthTokens } from '@music-sync/provider';

// https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow
const AUTHORIZE_URL = 'https://accounts.spotify.com/authorize';
const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const ME_URL = 'https://api.spotify.com/v1/me';

/**
 * What the provider needs: reading the user's saved songs and playlists, and
 * creating and filling playlists. `/me` (the account's id and name) needs no scope.
 */
export const spotifyScopes = [
  'user-library-read',
  'playlist-read-private',
  'playlist-read-collaborative',
  'playlist-modify-private',
  'playlist-modify-public',
];

interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
}

export function createSpotifyOAuth(config: OAuthClientConfig): OAuthClient {
  async function requestToken(params: Record<string, string>): Promise<OAuthTokens> {
    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        authorization: `Basic ${btoa(`${config.clientId}:${config.clientSecret}`)}`,
      },
      body: new URLSearchParams(params),
    });
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      // The code or refresh token was revoked, expired or already used.
      if (body?.error === 'invalid_grant') throw new OAuthGrantError(`spotify: invalid_grant`);
      throw new Error(`spotify: token request failed (${response.status} ${body?.error ?? ''})`);
    }
    const token = (await response.json()) as TokenResponse;
    return {
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? null,
      expiresAt: token.expires_in ? new Date(Date.now() + token.expires_in * 1000) : null,
      scope: token.scope ?? null,
    };
  }

  return {
    authorizationUrl({ redirectUri, state, codeChallenge }) {
      const url = new URL(AUTHORIZE_URL);
      url.search = new URLSearchParams({
        response_type: 'code',
        client_id: config.clientId,
        redirect_uri: redirectUri,
        scope: spotifyScopes.join(' '),
        state,
        code_challenge_method: 'S256',
        code_challenge: codeChallenge,
      }).toString();
      return url.toString();
    },

    exchangeCode: ({ redirectUri, code, codeVerifier }) =>
      requestToken({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        code_verifier: codeVerifier,
      }),

    refresh: (refreshToken) =>
      requestToken({ grant_type: 'refresh_token', refresh_token: refreshToken }),

    async getAccount(accessToken) {
      const response = await fetch(ME_URL, { headers: { authorization: `Bearer ${accessToken}` } });
      if (!response.ok) throw new Error(`spotify: GET /me failed (${response.status})`);
      const me = (await response.json()) as { id: string; display_name: string | null };
      return { id: me.id, name: me.display_name };
    },
  };
}
