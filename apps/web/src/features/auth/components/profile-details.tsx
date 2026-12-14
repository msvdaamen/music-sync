import { useCurrentUser } from '../api/get-current-user';
import { UserAvatar } from './user-avatar';

export function ProfileDetails() {
  const me = useCurrentUser();

  return (
    <section class="flex items-center gap-4 rounded-2xl border border-border p-6">
      <UserAvatar user={me.data} class="size-16 text-xl" />
      <div class="flex min-w-0 flex-col">
        <p class="truncate text-lg font-semibold">{me.data.name}</p>
        <p class="truncate text-sm text-muted-foreground">{me.data.email}</p>
      </div>
    </section>
  );
}
