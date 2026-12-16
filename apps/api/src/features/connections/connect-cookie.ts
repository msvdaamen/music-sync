import { CONNECT_TIMEOUT_SECONDS } from './connect-flow.service.ts';
import { CONNECTIONS_PATH } from './connections.paths.ts';

const COOKIE_NAME = 'music_sync_connect';

/** Keeps the connect flow's sealed state in the browser while the user is at the service. */
export class ConnectCookie {
  private readonly secure: boolean;

  constructor(webUrl: string) {
    this.secure = webUrl.startsWith('https:');
  }

  read(headers: Headers): string | null {
    const value = headers
      .get('cookie')
      ?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${COOKIE_NAME}=`))
      ?.slice(COOKIE_NAME.length + 1);
    return value || null;
  }

  /** The `Set-Cookie` value that stores the state. */
  set(sealedState: string): string {
    return this.serialize(sealedState, CONNECT_TIMEOUT_SECONDS);
  }

  /** The `Set-Cookie` value that removes the state. */
  clear(): string {
    return this.serialize('', 0);
  }

  private serialize(value: string, maxAge: number) {
    // Lax: the cookie must come along on the service's top-level redirect back.
    return `${COOKIE_NAME}=${value}; Path=${CONNECTIONS_PATH}; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${this.secure ? '; Secure' : ''}`;
  }
}
