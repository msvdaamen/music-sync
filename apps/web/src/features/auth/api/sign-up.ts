import { authClient } from '@/lib/auth-client';
import { queryClient } from '@/lib/query-client';

export type SignUpInput = { name: string; email: string; password: string };

export async function signUp(input: SignUpInput) {
  const result = await authClient.signUp.email(input);
  // Drop everything cached for the previous (or no) user.
  if (!result.error) queryClient.clear();
  return result;
}
