import { afterEach, describe, expect, it, vi } from 'vitest';
import { codeChallenge } from '../../core/crypto.ts';
import { ConnectFlowService } from './connect-flow.service.ts';
import { createTestServices } from './connections.test-support.ts';

const redirectUri = 'https://app.test/api/connections/spotify/callback';

/** A flow that `user-1` started, and the callback that would finish it. */
async function startFlow() {
  const services = createTestServices();
  const { service, registry, cipher } = services;
  const flow = new ConnectFlowService(service, registry, cipher, 'https://app.test');
  const { url, sealedState } = await flow.start('user-1', 'spotify');
  const callback = {
    provider: 'spotify' as const,
    userId: 'user-1',
    sealedState,
    query: { state: new URL(url).searchParams.get('state'), code: 'code-1', error: null },
  };
  return { ...services, flow, callback };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('ConnectFlowService', () => {
  it('connects the account, proving the code is for this browser (PKCE)', async () => {
    const { flow, callback, oauth, repository } = await startFlow();

    expect(await flow.finish(callback)).toBe('connected');

    const [authorized] = oauth.authorizationUrl.mock.lastCall!;
    const [exchanged] = oauth.exchangeCode.mock.lastCall!;
    expect(exchanged).toMatchObject({ redirectUri, code: 'code-1' });
    expect(authorized.redirectUri).toBe(redirectUri);
    expect(authorized.codeChallenge).toBe(await codeChallenge(exchanged.codeVerifier));
    expect(repository.rows).toMatchObject([{ userId: 'user-1', accountName: 'Listener' }]);
  });

  it('refuses a callback that is not for the flow this user started', async () => {
    const { flow, callback, oauth } = await startFlow();
    const query = callback.query;
    const refused = [
      { ...callback, sealedState: null },
      { ...callback, sealedState: 'forged' },
      { ...callback, query: { ...query, state: 'other' } },
      { ...callback, query: { ...query, state: null } },
      { ...callback, userId: 'user-2' },
      { ...callback, userId: null },
      { ...callback, provider: 'tidal' as const },
    ];

    for (const input of refused) expect(await flow.finish(input)).toBe('invalid_state');
    expect(oauth.exchangeCode).not.toHaveBeenCalled();
  });

  it('refuses a flow that took too long', async () => {
    const { flow, callback } = await startFlow();
    vi.useFakeTimers({ now: Date.now() + 10 * 60 * 1000 + 1 });

    expect(await flow.finish(callback)).toBe('invalid_state');
  });

  it('says when the user declined, or the service failed', async () => {
    const { flow, callback, oauth, repository } = await startFlow();
    const query = callback.query;
    const finish = (overrides: Partial<Record<'code' | 'error', string | null>>) =>
      flow.finish({ ...callback, query: { ...query, ...overrides } });

    expect(await finish({ code: null, error: 'access_denied' })).toBe('access_denied');
    expect(await finish({ code: null, error: 'server_error' })).toBe('failed');
    expect(await finish({ code: null })).toBe('failed');

    vi.spyOn(console, 'error').mockImplementation(() => {});
    oauth.exchangeCode.mockRejectedValue(new Error('500'));
    expect(await finish({})).toBe('failed');
    expect(repository.rows).toEqual([]);
  });

  it("can't start for a service that isn't supported yet", async () => {
    const { flow } = await startFlow();

    expect(flow.canConnect('tidal')).toBe(false);
    await expect(flow.start('user-1', 'tidal')).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });
});
