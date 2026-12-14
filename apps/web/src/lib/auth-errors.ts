type AuthError = { code?: string; message?: string; status?: number };

const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Check them and try again.",
  USER_ALREADY_EXISTS: 'An account with this email already exists.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'An account with this email already exists.',
  PASSWORD_TOO_SHORT: 'Use at least 8 characters.',
  PASSWORD_TOO_LONG: 'Use at most 128 characters.',
  INVALID_EMAIL: 'Enter an email address like you@example.com.',
  EMAIL_NOT_VERIFIED: 'Verify your email address before signing in.',
};

export function authErrorMessage(error: AuthError): string {
  if (error.status === 429) return 'Too many attempts. Wait a moment and try again.';
  if (error.status && error.status >= 500) {
    return "We couldn't reach Music Sync right now. Try again in a moment.";
  }
  if (error.code && messages[error.code]) return messages[error.code];
  return error.message || 'Something went wrong. Try again.';
}

export function isEmailTaken(error: AuthError): boolean {
  return (
    error.code === 'USER_ALREADY_EXISTS' || error.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL'
  );
}

// Only same-app paths, so a crafted link can't send people elsewhere after signing in.
export function safeRedirect(value: unknown): string | undefined {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : undefined;
}
