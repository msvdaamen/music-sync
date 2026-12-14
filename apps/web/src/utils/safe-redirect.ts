// Only same-app paths, so a crafted link can't send people elsewhere after signing in.
export function safeRedirect(value: unknown): string | undefined {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : undefined;
}
