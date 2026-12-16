import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AuthService } from '../auth/auth.service.ts';
import { ConnectCallbackHandler } from './connect-callback.handler.ts';
import { ConnectCookie } from './connect-cookie.ts';
import { ConnectFlowService } from './connect-flow.service.ts';
import { createTestServices } from './connections.test-support.ts';

const CLEARED = /^music_sync_connect=; .*Max-Age=0/;

async function setup() {
  const { service, registry, cipher } = createTestServices();
  const flow = new ConnectFlowService(service, registry, cipher, 'https://app.test');
  const authenticate = vi.fn<AuthService['authenticate']>(
    async () =>
      ({ user: { id: 'user-1' }, setCookies: [] }) as unknown as Awaited<
        ReturnType<AuthService['authenticate']>
      >,
  );
  const handler = new ConnectCallbackHandler(
    { authenticate } as unknown as AuthService,
    flow,
    new ConnectCookie('https://app.test'),
  );

  const { url, sealedState } = await flow.start('user-1', 'spotify');
  const state = new URL(url).searchParams.get('state');
  const visit = async (path: string, init?: RequestInit) => {
    const headers = { cookie: `other=1; music_sync_connect=${sealedState}` };
    const response = await handler.handle(
      new Request(`https://app.test/api/connections/${path}`, { headers, ...init }),
    );
    return (
      response && {
        status: response.status,
        location: response.headers.get('location'),
        cookies: response.headers.getSetCookie(),
      }
    );
  };
  return { authenticate, state, visit };
}

afterEach(() => vi.restoreAllMocks());

describe('ConnectCallbackHandler', () => {
  it('sends the user back to the app, and uses the state once', async () => {
    const { state, visit } = await setup();

    expect(await visit(`spotify/callback?code=c&state=${state}`)).toEqual({
      status: 302,
      location: '/providers?connected=spotify',
      cookies: [expect.stringMatching(CLEARED)],
    });
  });

  it("keeps the state of another tab's flow when the callback is not for it", async () => {
    const { visit } = await setup();

    expect(await visit('spotify/callback?code=c&state=older-flow')).toEqual({
      status: 302,
      location: '/providers?connectError=invalid_state&provider=spotify',
      cookies: [],
    });
  });

  it('passes on renewed session cookies', async () => {
    const { authenticate, state, visit } = await setup();
    const { user } = await authenticate(new Headers());
    authenticate.mockResolvedValue({ user, setCookies: ['session=new; Path=/'] });

    const response = await visit(`spotify/callback?code=c&state=${state}`);

    expect(response?.cookies).toEqual(['session=new; Path=/', expect.stringMatching(CLEARED)]);
  });

  it('sends the user back to the app when something breaks', async () => {
    const { authenticate, state, visit } = await setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    authenticate.mockRejectedValue(new Error('no database'));

    expect(await visit(`spotify/callback?code=c&state=${state}`)).toMatchObject({
      status: 302,
      location: '/providers?connectError=failed&provider=spotify',
    });
  });

  it('leaves other requests alone', async () => {
    const { visit } = await setup();

    expect(await visit('spotify/callback', { method: 'POST' })).toBeNull();
    expect(await visit('tidal/callback')).toBeNull();
    expect(await visit('spotify')).toBeNull();
  });
});
