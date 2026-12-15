import { defineRelationsPart, sql } from 'drizzle-orm';
import { pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';
import type { ProviderId } from '@music-sync/provider';
import { user } from './auth-schema.ts';

/**
 * A user's account on a music service, connected with OAuth so the API can call
 * the service for them (src/connections.ts). Not a way to sign in: that is
 * Better Auth's `account` table. Tokens are encrypted (src/crypto.ts).
 */
export const providerConnection = pgTable(
  'provider_connection',
  {
    id: uuid('id')
      .default(sql`uuidv7()`)
      .primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    provider: text('provider').$type<ProviderId>().notNull(),
    /** The user's id on the service. */
    accountId: text('account_id').notNull(),
    /** The user's display name on the service. */
    accountName: text('account_name'),
    accessToken: text('access_token').notNull(),
    refreshToken: text('refresh_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at'),
    scope: text('scope'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  // One account per service per user; also the index for looking one up.
  (table) => [unique('provider_connection_user_provider_unique').on(table.userId, table.provider)],
);

export const connectionRelations = defineRelationsPart({ user, providerConnection }, (r) => ({
  providerConnection: {
    user: r.one.user({ from: r.providerConnection.userId, to: r.user.id }),
  },
}));
