import { Link } from '@tanstack/solid-router';
import ChevronsUpDown from '@lucide/solid/icons/chevrons-up-down';
import LogOut from '@lucide/solid/icons/log-out';
import UserRound from '@lucide/solid/icons/user-round';
import { Menu, MenuTrigger } from '@ui-sdk/solid/menu';
import { MenuContent, MenuItem, MenuItemIcon, MenuSeparator } from '@/components/ui/menu';
import { useCurrentUser } from '../api/get-current-user';
import { signOut } from '../api/sign-out';
import { UserAvatar } from './user-avatar';

export function UserMenu(props: { onSignedOut: () => Promise<void> | void }) {
  const me = useCurrentUser();

  const handleSignOut = async () => {
    await signOut();
    await props.onSignedOut();
  };

  return (
    <Menu>
      <MenuTrigger class="flex w-full cursor-pointer items-center gap-3 rounded-lg p-1 text-left outline-none select-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 data-open:bg-muted lg:p-2">
        <UserAvatar user={me.data} />
        {/* Visually hidden on small screens, where the trigger is just the avatar, but still its name. */}
        <span class="sr-only lg:not-sr-only lg:flex lg:min-w-0 lg:flex-1 lg:flex-col">
          <span class="truncate text-sm font-medium">{me.data.name}</span>
          <span class="truncate text-xs text-muted-foreground">{me.data.email}</span>
        </span>
        <ChevronsUpDown
          aria-hidden="true"
          class="hidden size-4 shrink-0 text-muted-foreground lg:block"
        />
      </MenuTrigger>
      <MenuContent side="top" align="start" class="w-(--anchor-width) min-w-56">
        <div class="flex flex-col px-2.5 py-1.5 lg:hidden">
          <span class="truncate text-sm font-medium">{me.data.name}</span>
          <span class="truncate text-xs text-muted-foreground">{me.data.email}</span>
        </div>
        <MenuSeparator class="lg:hidden" />
        <MenuItem
          label="Profile"
          render={(itemProps) => (
            <Link {...itemProps} to="/profile">
              <MenuItemIcon>
                <UserRound />
              </MenuItemIcon>
              Profile
            </Link>
          )}
        />
        <MenuSeparator />
        <MenuItem label="Sign out" onSelect={handleSignOut}>
          <MenuItemIcon>
            <LogOut />
          </MenuItemIcon>
          Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
