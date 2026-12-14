import { authClient } from '@/lib/auth-client';
import { queryClient } from '@/lib/query-client';

export async function signOut() {
  const result = await authClient.signOut();
  // Nothing cached for this user should outlive the session.
  queryClient.clear();
  return result;
}
