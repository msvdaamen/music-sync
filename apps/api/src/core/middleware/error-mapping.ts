import { ORPCError } from '@orpc/server';
import type { Middleware } from '@orpc/server';
import { AppError } from '../errors.ts';

/** Turns AppErrors into ORPCErrors. Anything else is a bug, and stays a 500 without details. */
export const errorMapping: Middleware<
  object,
  object,
  unknown,
  unknown,
  Record<never, never>,
  Record<never, never>
> = async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error instanceof AppError) {
      throw new ORPCError(error.code, { message: error.message, data: error.data, cause: error });
    }
    throw error;
  }
};
