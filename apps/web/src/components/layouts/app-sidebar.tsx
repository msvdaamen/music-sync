import type { JSX } from '@solidjs/web';
import { Link } from '@tanstack/solid-router';
import House from '@lucide/solid/icons/house';
import { Logo } from '@/components/logo';

// A top bar on small screens, a full-height sidebar from `lg` up.
export function AppSidebar(props: { account: JSX.Element }) {
  return (
    <aside class="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-background px-4 lg:h-dvh lg:flex-col lg:items-stretch lg:gap-6 lg:border-r lg:border-b-0 lg:p-3">
      <Link
        to="/"
        class="flex w-fit items-center gap-2.5 rounded-md text-[0.95rem] font-semibold tracking-tight no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:px-2 lg:pt-2"
      >
        <Logo class="size-8 shrink-0" />
        Music Sync
      </Link>

      <nav aria-label="Main" class="hidden flex-col gap-0.5 lg:flex">
        <Link
          to="/"
          activeOptions={{ exact: true }}
          class="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-muted-foreground no-underline outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 data-[status=active]:bg-muted data-[status=active]:text-foreground"
        >
          <House aria-hidden="true" class="size-4 shrink-0" />
          Home
        </Link>
      </nav>

      <div class="ml-auto lg:mt-auto lg:ml-0 lg:border-t lg:border-border lg:pt-3">
        {props.account}
      </div>
    </aside>
  );
}
