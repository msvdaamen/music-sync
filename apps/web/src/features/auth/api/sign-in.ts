import { authClient } from '@/lib/auth-client';
import { queryClient } from '@/lib/query-client';

export type SignInInput = { email: string; password: string; rememberMe: boolean };

export async function signIn(input: SignInInput) {
  const result = await authClient.signIn.email(input);
  // Drop everything cached for the previous (or no) user.
  if (!result.error) queryClient.clear();
  return result;
}
