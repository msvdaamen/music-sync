import { Link } from '@tanstack/solid-router';
import ChevronsUpDown from '@lucide/solid/icons/chevrons-up-down';
import LogOut from '@lucide/solid/icons/log-out';
import UserRound from '@lucide/solid/icons/user-round';
import { Menu, MenuTrigger } from '@ui-sdk/solid/menu';
import { MenuContent, MenuItem, MenuItemIcon, MenuSeparator } from '@/components/ui/menu';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useCurrentUser } from '../api/get-current-user';
import { signOut } from '../api/sign-out';
import { UserAvatar } from './user-avatar';

export function UserMenu(props: { onSignedOut: () => Promise<void> | void }) {
  const me = useCurrentUser();
  // Matches Tailwind's `lg`, where the top bar becomes a sidebar.
  const isDesktop = useMediaQuery('(min-width: 64rem)');

  const handleSignOut = async () => {
    await signOut();
    await props.onSignedOut();
  };

  return (
    <Menu>
      <MenuTrigger class="flex w-full cursor-pointer items-center gap-2 rounded-lg p-1 text-left outline-none select-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 data-open:bg-muted lg:h-12 lg:p-2">
        <UserAvatar user={me.data} shape="square" />
        {/* Visually hidden on small screens, where the trigger is just the avatar, but still its name. */}
        <span class="sr-only lg:not-sr-only lg:grid lg:min-w-0 lg:flex-1 lg:leading-tight">
          <span class="truncate text-sm font-semibold">{me.data.name}</span>
          <span class="truncate text-xs">{me.data.email}</span>
        </span>
        <ChevronsUpDown aria-hidden="true" class="ml-auto hidden size-4 shrink-0 lg:block" />
      </MenuTrigger>
      <MenuContent
        side={isDesktop() ? 'right' : 'bottom'}
        align="end"
        sideOffset={isDesktop() ? 16 : 6}
        class="min-w-56"
      >
        <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
          <UserAvatar user={me.data} shape="square" />
          <div class="grid min-w-0 flex-1 leading-tight">
            <span class="truncate font-semibold">{me.data.name}</span>
            <span class="truncate text-xs">{me.data.email}</span>
          </div>
        </div>
        <MenuSeparator />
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
