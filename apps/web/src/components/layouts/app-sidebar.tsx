import type { JSX } from '@solidjs/web';
import { Link } from '@tanstack/solid-router';
import House from '@lucide/solid/icons/house';
import Plug from '@lucide/solid/icons/plug';
import { Logo } from '@/components/logo';
import { sidebarItemClass } from './sidebar-item';

// A top bar on small screens, a full-height sidebar from `lg` up. `children` are
// the sidebar's navigation items after Home.
export function AppSidebar(props: { account: JSX.Element; children?: JSX.Element }) {
  return (
    <aside class="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background px-4 lg:h-dvh lg:flex-col lg:items-stretch lg:gap-6 lg:border-r lg:border-b-0 lg:p-3">
      <Link
        to="/"
        class="flex w-fit items-center gap-2.5 rounded-md text-[0.95rem] font-semibold tracking-tight no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:px-2 lg:pt-2"
      >
        <Logo class="size-8 shrink-0" />
        Music Sync
      </Link>

      {/* The top bar has no room for submenus, so it links straight to the overview. */}
      <nav aria-label="Main" class="ml-auto lg:hidden">
        <Link to="/providers" class={sidebarItemClass}>
          <Plug aria-hidden="true" class="size-4 shrink-0" />
          Providers
        </Link>
      </nav>

      <nav
        aria-label="Main"
        class="hidden min-h-0 flex-col gap-0.5 overflow-y-auto lg:-m-1 lg:flex lg:p-1"
      >
        <Link to="/" activeOptions={{ exact: true }} class={sidebarItemClass}>
          <House aria-hidden="true" class="size-4 shrink-0" />
          Home
        </Link>
        {props.children}
      </nav>

      <div class="lg:mt-auto">{props.account}</div>
    </aside>
  );
}
