// Errors that services throw on purpose. They don't know about oRPC or HTTP: the
// error-mapping middleware turns them into ORPCErrors with the same code.

export type AppErrorCode = 'BAD_REQUEST' | 'UNAUTHORIZED' | 'PRECONDITION_FAILED';

export abstract class AppError extends Error {
  abstract readonly code: AppErrorCode;
  /** Sent to the client with the message, so it can react to the exact reason. */
  readonly data?: Record<string, unknown>;
}

export class BadRequestError extends AppError {
  override name = 'BadRequestError';
  readonly code = 'BAD_REQUEST';
}

export class UnauthorizedError extends AppError {
  override name = 'UnauthorizedError';
  readonly code = 'UNAUTHORIZED';
}
