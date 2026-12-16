import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

/**
 * Workers can't reuse a database connection across requests, so create one per
 * request and close it afterwards (`db.$client.end()`). It only connects on the
 * first query. Hyperdrive does the real pooling.
 */
export function createDb(connectionString: string) {
  return drizzle({ client: new Pool({ connectionString, max: 5 }) });
}

export type Db = ReturnType<typeof createDb>;

/** An open transaction, as passed to the callback of `db.transaction`. */
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

/** What a query can run on: the database itself, or a transaction. */
export type DbExecutor = Db | Tx;
