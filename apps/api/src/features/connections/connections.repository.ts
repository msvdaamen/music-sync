import type { ProviderId } from '@music-sync/provider';
import { and, asc, eq } from 'drizzle-orm';
import type { Db, DbExecutor } from '../../core/db/client.ts';
import { providerConnection, type ProviderConnectionRow } from './connections.schema.ts';

/** What connecting a service stores. The tokens are already encrypted. */
export type ConnectionValues = Pick<
  ProviderConnectionRow,
  'accountId' | 'accountName' | 'accessToken' | 'refreshToken' | 'accessTokenExpiresAt' | 'scope'
>;

export class ConnectionsRepository {
  constructor(private readonly db: Db) {}

  listByUser(userId: string, executor: DbExecutor = this.db) {
    return executor
      .select({
        provider: providerConnection.provider,
        accountName: providerConnection.accountName,
        createdAt: providerConnection.createdAt,
      })
      .from(providerConnection)
      .where(eq(providerConnection.userId, userId))
      .orderBy(asc(providerConnection.createdAt));
  }

  async find(
    userId: string,
    provider: ProviderId,
    executor: DbExecutor = this.db,
  ): Promise<ProviderConnectionRow | null> {
    const [row] = await executor
      .select()
      .from(providerConnection)
      .where(this.matches(userId, provider));
    return row ?? null;
  }

  /** Locks the connection until the transaction ends, waiting for whoever holds it now. */
  async findForUpdate(
    userId: string,
    provider: ProviderId,
    executor: DbExecutor,
  ): Promise<ProviderConnectionRow | null> {
    const [row] = await executor
      .select()
      .from(providerConnection)
      .where(this.matches(userId, provider))
      .for('update');
    return row ?? null;
  }

  /**
   * Connecting again replaces the tokens, and the account if it's a different one. It
   * counts as a new connection, so `createdAt` starts over.
   */
  async upsert(
    userId: string,
    provider: ProviderId,
    values: ConnectionValues,
    executor: DbExecutor = this.db,
  ) {
    const now = new Date();
    await executor
      .insert(providerConnection)
      .values({ userId, provider, ...values })
      .onConflictDoUpdate({
        target: [providerConnection.userId, providerConnection.provider],
        set: { ...values, createdAt: now, updatedAt: now },
      });
  }

  async update(id: string, values: Partial<ConnectionValues>, executor: DbExecutor = this.db) {
    await executor.update(providerConnection).set(values).where(eq(providerConnection.id, id));
  }

  async delete(userId: string, provider: ProviderId, executor: DbExecutor = this.db) {
    await executor.delete(providerConnection).where(this.matches(userId, provider));
  }

  private matches(userId: string, provider: ProviderId) {
    return and(eq(providerConnection.userId, userId), eq(providerConnection.provider, provider));
  }
}
