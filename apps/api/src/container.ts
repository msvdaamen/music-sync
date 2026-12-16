import { Cipher } from './core/crypto.ts';
import type { Db } from './core/db/client.ts';
import { AuthService } from './features/auth/auth.service.ts';
import { ConnectCallbackHandler } from './features/connections/connect-callback.handler.ts';
import { ConnectCookie } from './features/connections/connect-cookie.ts';
import { ConnectFlowService } from './features/connections/connect-flow.service.ts';
import { ConnectionsRepository } from './features/connections/connections.repository.ts';
import { ConnectionsService } from './features/connections/connections.service.ts';
import { TokenCipher } from './features/connections/token-cipher.ts';
import { ProviderRegistry } from './features/providers/provider-registry.ts';

/**
 * Composition root: the one place that creates and wires services, and that hands
 * them the settings and secrets they need from `env`. A new container is made for
 * every request, because the database connection only lives for that request.
 * Everything is created on first use, so a request only builds what it needs.
 */
export class Container {
  #authService?: AuthService;
  #cipher?: Cipher;
  #connectCallbackHandler?: ConnectCallbackHandler;
  #connectCookie?: ConnectCookie;
  #connectFlowService?: ConnectFlowService;
  #connectionsRepository?: ConnectionsRepository;
  #connectionsService?: ConnectionsService;
  #providerRegistry?: ProviderRegistry;

  constructor(
    private readonly env: Env,
    private readonly db: Db,
    /** Keeps the request, and its database connection, alive for work after the response. */
    private readonly waitUntil: (promise: Promise<unknown>) => void,
  ) {}

  get authService() {
    return (this.#authService ??= new AuthService(this.db, {
      secret: this.env.BETTER_AUTH_SECRET,
      baseURL: this.env.WEB_URL,
      waitUntil: this.waitUntil,
    }));
  }

  get connectionsService() {
    return (this.#connectionsService ??= new ConnectionsService(
      this.db,
      this.connectionsRepository,
      this.providerRegistry,
      new TokenCipher(this.cipher),
    ));
  }

  get connectFlowService() {
    return (this.#connectFlowService ??= new ConnectFlowService(
      this.connectionsService,
      this.providerRegistry,
      this.cipher,
      this.env.WEB_URL,
    ));
  }

  get connectCookie() {
    return (this.#connectCookie ??= new ConnectCookie(this.env.WEB_URL));
  }

  get connectCallbackHandler() {
    return (this.#connectCallbackHandler ??= new ConnectCallbackHandler(
      this.authService,
      this.connectFlowService,
      this.connectCookie,
    ));
  }

  private get connectionsRepository() {
    return (this.#connectionsRepository ??= new ConnectionsRepository(this.db));
  }

  private get providerRegistry() {
    return (this.#providerRegistry ??= new ProviderRegistry({
      spotify: {
        clientId: this.env.SPOTIFY_CLIENT_ID,
        clientSecret: this.env.SPOTIFY_CLIENT_SECRET,
      },
    }));
  }

  private get cipher() {
    return (this.#cipher ??= new Cipher(this.env.CONNECTIONS_SECRET));
  }
}
