import { Button } from '@/components/ui/button';
import { useCurrentUser } from '../api/get-current-user';
import { signOut } from '../api/sign-out';

export function CurrentUser(props: { onSignedOut: () => Promise<void> | void }) {
  const me = useCurrentUser();

  const handleSignOut = async () => {
    await signOut();
    await props.onSignedOut();
  };

  return (
    <section class="flex flex-col items-start gap-2">
      <p>
        Signed in as <strong>{me.data.name}</strong> ({me.data.email})
      </p>
      <Button variant="outline" onClick={handleSignOut}>
        Sign out
      </Button>
    </section>
  );
}
