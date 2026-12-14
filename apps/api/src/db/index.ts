import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { relations } from './relations.ts';

/**
 * Workers can't reuse a database connection across requests, so create one per
 * request and close it afterwards. Hyperdrive does the real pooling.
 */
export function createDb(connectionString: string) {
  const pool = new Pool({ connectionString, max: 5 });
  return { db: drizzle({ client: pool, relations }), close: () => pool.end() };
}

export type Db = ReturnType<typeof createDb>['db'];
