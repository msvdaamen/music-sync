import { OAuthGrantError } from '@music-sync/provider';
import { describe, expect, it } from 'vitest';
import { account, createTestServices, tokens } from './connections.test-support.ts';

const owner = { userId: 'user-1', provider: 'spotify' } as const;
const expired = { expiresAt: new Date(Date.now() - 1000) };
const reconnectRequired = {
  code: 'PRECONDITION_FAILED',
  data: { provider: 'spotify', reason: 'reconnect_required' },
};

describe('ConnectionsService.getProvider', () => {
  it('uses the stored token while it is valid', async () => {
    const { service, oauth, usedAccessToken } = createTestServices();
    await service.save(owner, account, tokens('first'));

    const provider = await service.getProvider('user-1', 'spotify');

    expect(provider.id).toBe('spotify');
    expect(usedAccessToken()).toBe('access-first');
    expect(oauth.refresh).not.toHaveBeenCalled();
  });

  it("fails when the user hasn't connected the service", async () => {
    const { service } = createTestServices();
    await service.save(owner, account, tokens('first'));

    await expect(service.getProvider('user-2', 'spotify')).rejects.toMatchObject({
      code: 'PRECONDITION_FAILED',
      data: { provider: 'spotify', reason: 'not_connected' },
    });
  });

  it('refreshes a token that is about to expire, and keeps the new ones', async () => {
    const { service, oauth, usedAccessToken } = createTestServices();
    await service.save(
      owner,
      account,
      tokens('first', { expiresAt: new Date(Date.now() + 30_000) }),
    );

    await service.getProvider('user-1', 'spotify');
    await service.getProvider('user-1', 'spotify');

    expect(oauth.refresh).toHaveBeenCalledExactlyOnceWith('refresh-first');
    expect(usedAccessToken()).toBe('access-refreshed');
  });

  it("keeps the old refresh token when the service doesn't send a new one", async () => {
    const { service, oauth } = createTestServices();
    oauth.refresh.mockResolvedValue(tokens('refreshed', { refreshToken: null, ...expired }));
    await service.save(owner, account, tokens('first', expired));

    await service.getProvider('user-1', 'spotify');
    await service.getProvider('user-1', 'spotify');

    expect(oauth.refresh.mock.calls).toEqual([['refresh-first'], ['refresh-first']]);
  });

  it('uses what another request stored while this one waited for the lock', async () => {
    const { service, oauth, repository, usedAccessToken } = createTestServices();
    await service.save(owner, account, tokens('first', expired));
    repository.whileWaitingForLock = () => service.save(owner, account, tokens('other'));

    await service.getProvider('user-1', 'spotify');

    expect(usedAccessToken()).toBe('access-other');
    expect(oauth.refresh).not.toHaveBeenCalled();
  });

  it('asks to reconnect when access was revoked, or there is no refresh token', async () => {
    const { service, oauth } = createTestServices();
    oauth.refresh.mockRejectedValue(new OAuthGrantError('invalid_grant'));
    await service.save(owner, account, tokens('first', expired));
    await expect(service.getProvider('user-1', 'spotify')).rejects.toMatchObject(reconnectRequired);

    await service.save(owner, account, tokens('first', { ...expired, refreshToken: null }));
    await expect(service.getProvider('user-1', 'spotify')).rejects.toMatchObject(reconnectRequired);
  });

  it("doesn't ask to reconnect when the service is down", async () => {
    const { service, oauth } = createTestServices();
    oauth.refresh.mockRejectedValue(new Error('503'));
    await service.save(owner, account, tokens('first', expired));

    await expect(service.getProvider('user-1', 'spotify')).rejects.toThrow('503');
  });

  it('asks to reconnect after CONNECTIONS_SECRET changed', async () => {
    const { service, serviceWithSecret } = createTestServices();
    await service.save(owner, account, tokens('first'));

    await expect(
      serviceWithSecret('x'.repeat(32)).getProvider('user-1', 'spotify'),
    ).rejects.toMatchObject(reconnectRequired);
  });
});

it('stores tokens encrypted, and bound to their user and kind', async () => {
  const { service, repository } = createTestServices();
  await service.save(owner, account, tokens('first'));
  const [row] = repository.rows;
  expect(JSON.stringify(row)).not.toMatch(/access-first|refresh-first/);

  // Copied to another user, or with the refresh token in the access token's place.
  repository.rows = [{ ...row!, userId: 'user-2' }];
  await expect(service.getProvider('user-2', 'spotify')).rejects.toMatchObject(reconnectRequired);
  repository.rows = [{ ...row!, accessToken: row!.refreshToken! }];
  await expect(service.getProvider('user-1', 'spotify')).rejects.toMatchObject(reconnectRequired);
});
