import type { OAuthClient, OAuthTokens, ProviderId } from '@music-sync/provider';
import { vi } from 'vitest';
import { Cipher } from '../../core/crypto.ts';
import type { Db } from '../../core/db/client.ts';
import { ProviderRegistry } from '../providers/provider-registry.ts';
import { type ConnectionValues, ConnectionsRepository } from './connections.repository.ts';
import type { ProviderConnectionRow } from './connections.schema.ts';
import { ConnectionsService } from './connections.service.ts';
import { TokenCipher } from './token-cipher.ts';

/** Keeps connections in memory. It doesn't lock, so it can't show two refreshes racing. */
export class FakeConnectionsRepository extends ConnectionsRepository {
  rows: ProviderConnectionRow[] = [];
  /** Runs when a lock is requested: what another request did while this one waited for it. */
  whileWaitingForLock?: () => Promise<void>;

  constructor() {
    super(undefined as never);
  }

  override async find(userId: string, provider: ProviderId) {
    return this.rows.find((row) => row.userId === userId && row.provider === provider) ?? null;
  }

  override async findForUpdate(userId: string, provider: ProviderId) {
    await this.whileWaitingForLock?.();
    return this.find(userId, provider);
  }

  override async upsert(userId: string, provider: ProviderId, values: ConnectionValues) {
    const id = (await this.find(userId, provider))?.id ?? crypto.randomUUID();
    const now = new Date();
    this.rows = this.rows.filter((row) => row.id !== id);
    this.rows.push({ id, userId, provider, ...values, createdAt: now, updatedAt: now });
  }

  override async update(id: string, values: Partial<ConnectionValues>) {
    this.rows = this.rows.map((row) => (row.id === id ? { ...row, ...values } : row));
  }

  override async delete(userId: string, provider: ProviderId) {
    this.rows = this.rows.filter((row) => row.userId !== userId || row.provider !== provider);
  }
}

export const account = { id: 'account-1', name: 'Listener' };

export function tokens(name: string, overrides?: Partial<OAuthTokens>): OAuthTokens {
  return {
    accessToken: `access-${name}`,
    refreshToken: `refresh-${name}`,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    scope: 'read',
    ...overrides,
  };
}

/** The connection services with a fake database and a fake Spotify. */
export function createTestServices(secret = 's'.repeat(32)) {
  const oauth = {
    authorizationUrl: vi.fn<OAuthClient['authorizationUrl']>(
      ({ state }) => `https://service.test/authorize?state=${state}`,
    ),
    exchangeCode: vi.fn<OAuthClient['exchangeCode']>(async () => tokens('first')),
    refresh: vi.fn<OAuthClient['refresh']>(async () => tokens('refreshed')),
    getAccount: vi.fn<OAuthClient['getAccount']>(async () => account),
  };
  const registry = new ProviderRegistry({ spotify: { clientId: '', clientSecret: '' } });
  vi.spyOn(registry, 'findOAuthClient').mockImplementation((id) =>
    id === 'spotify' ? oauth : null,
  );
  const create = vi.spyOn(registry, 'create');

  const db = { transaction: (run: (tx: unknown) => unknown) => run({}) } as unknown as Db;
  const repository = new FakeConnectionsRepository();
  const serviceWithSecret = (value: string) =>
    new ConnectionsService(db, repository, registry, new TokenCipher(new Cipher(value)));

  return {
    oauth,
    registry,
    repository,
    cipher: new Cipher(secret),
    service: serviceWithSecret(secret),
    serviceWithSecret,
    /** The access token the provider was last created with. */
    usedAccessToken: () => create.mock.lastCall?.[1].accessToken,
  };
}
