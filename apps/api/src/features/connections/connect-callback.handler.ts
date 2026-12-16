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
    if (request.method !== 'GET' || !provider || !this.connectFlowService.canConnect(provider)) {
      return null;
    }

    const { user } = await this.authService.authenticate(request.headers);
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
    return this.backToApp(provider, outcome);
  }

  private backToApp(provider: ProviderId, outcome: ConnectOutcome) {
    const search = new URLSearchParams(
      outcome === 'connected' ? { connected: provider } : { connectError: outcome, provider },
    );
    return new Response(null, {
      status: 302,
      headers: {
        location: `${RETURN_PATH}?${search}`,
        // The state is single use.
        'set-cookie': this.connectCookie.clear(),
        'cache-control': 'no-store',
      },
    });
  }
}
