/**
 * Auth endpoints that check a password or send an email. These get the strict
 * rate limit. Mirrors Better Auth's built-in special rules; add paths here when
 * enabling plugins with similar endpoints.
 */
export const sensitiveAuthPaths = [
  '/api/auth/sign-in',
  '/api/auth/sign-up',
  '/api/auth/change-password',
  '/api/auth/change-email',
  '/api/auth/request-password-reset',
  '/api/auth/forget-password',
  '/api/auth/reset-password',
  '/api/auth/send-verification-email',
] as const;
