import { defineRelations } from 'drizzle-orm';
import { authRelations } from './auth-schema.ts';
import * as schema from './schema.ts';

/**
 * Drizzle 1.x relations (v2). `defineRelations(schema)` registers every table;
 * the parts (e.g. Better Auth's `authRelations`) add the relations between them.
 */
export const relations = { ...defineRelations(schema), ...authRelations };
