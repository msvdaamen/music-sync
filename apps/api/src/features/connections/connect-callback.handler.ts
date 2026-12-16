import { providerIds } from '@music-sync/provider';
import type { ProviderId } from '@music-sync/provider';
import type { AuthService } from '../auth/auth.service.ts';
import type { ConnectCookie } from './connect-cookie.ts';
import type { ConnectFlowService, ConnectOutcome } from './connect-flow.service.ts';
import { callbackPath } from './connections.paths.ts';

/** Where the user goes next, in the web app. */
const RETURN_PATH = '/providers';

/**
 * The route a music service sends the user back to after they approved (or
 * declined) the connection. A plain redirect, so it can't be an oRPC procedure.
 */
export class ConnectCallbackHandler {
  constructor(
    private readonly authService: AuthService,
    private readonly connectFlowService: ConnectFlowService,
    private readonly connectCookie: ConnectCookie,
  ) {}

  /**
   * Redirects to the web app with `?connected=<provider>` on success, otherwise
   * `?connectError=<code>&provider=<provider>`. Returns null when the request
   * isn't for this route.
   */
  async handle(request: Request): Promise<Response | null> {
    const { pathname, searchParams } = new URL(request.url);
    const provider = providerIds.find((id) => pathname === callbackPath(id));
    if (request.method !== 'GET' || !provider) return null;

    try {
      if (!this.connectFlowService.canConnect(provider)) return null;

      const { user, setCookies } = await this.authService.authenticate(request.headers);
      const outcome = await this.connectFlowService.finish({
        provider,
        userId: user?.id ?? null,
        sealedState: this.connectCookie.read(request.headers),
        query: {
          state: searchParams.get('state'),
          code: searchParams.get('code'),
          error: searchParams.get('error'),
        },
      });
      return this.backToApp(provider, outcome, setCookies);
    } catch (error) {
      // The user came here from another site: show them the app, not a bare error page.
      console.error(`The ${provider} callback failed`, error);
      return this.backToApp(provider, 'failed');
    }
  }

  private backToApp(provider: ProviderId, outcome: ConnectOutcome, setCookies: string[] = []) {
    const search = new URLSearchParams(
      outcome === 'connected' ? { connected: provider } : { connectError: outcome, provider },
    );
    const headers = new Headers({
      location: `${RETURN_PATH}?${search}`,
      'cache-control': 'no-store',
    });
    for (const cookie of setCookies) headers.append('set-cookie', cookie);
    // The state is single use. If it didn't match, it belongs to a flow the user started
    // later, such as in another tab, which can still finish.
    if (outcome !== 'invalid_state') headers.append('set-cookie', this.connectCookie.clear());
    return new Response(null, { status: 302, headers });
  }
}
