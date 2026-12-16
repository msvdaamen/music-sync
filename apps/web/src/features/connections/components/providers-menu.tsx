import ChevronRight from '@lucide/solid/icons/chevron-right';
import LayoutGrid from '@lucide/solid/icons/layout-grid';
import Plug from '@lucide/solid/icons/plug';
import { Link, useLocation } from '@tanstack/solid-router';
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/solid/collapsible';
import { createMemo, createSignal, Errored, For, Loading } from 'solid-js';
import { sidebarItemClass } from '@/components/layouts/sidebar-item';
import { refetchConnections, useConnections } from '../api/get-connections';
import { providers } from '../utils/providers';
import { ProviderLogo } from './provider-logo';

/** The sidebar's Providers submenu: the overview, then each connected provider. */
export function ProvidersMenu() {
  const location = useLocation();
  const inProviders = createMemo(() => location().pathname.startsWith('/providers'));
  // Opens on entering the section; otherwise stays the way the user left it.
  const [open, setOpen] = createSignal<boolean>((wasOpen) => inProviders() || !!wasOpen);

  return (
    <Collapsible open={open()} onOpenChange={setOpen}>
      <CollapsibleTrigger class={[sidebarItemClass, 'group cursor-pointer select-none']}>
        <Plug aria-hidden="true" class="size-4 shrink-0" />
        Providers
        <ChevronRight
          aria-hidden="true"
          class="ml-auto size-4 shrink-0 transition-transform group-data-open:rotate-90"
        />
      </CollapsibleTrigger>
      <CollapsiblePanel class="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
        <ul class="mt-0.5 ml-4.5 flex flex-col gap-0.5 border-l border-border py-0.5 pr-0.5 pl-2">
          <li>
            {/* The search params hold the result of connecting; it's the same page with them. */}
            <Link
              to="/providers"
              activeOptions={{ exact: true, includeSearch: false }}
              class={sidebarItemClass}
            >
              <LayoutGrid aria-hidden="true" class="size-4 shrink-0" />
              Overview
            </Link>
          </li>
          <Errored
            fallback={(_, reset) => (
              <li>
                <button
                  type="button"
                  class={[sidebarItemClass, 'cursor-pointer']}
                  onClick={() => refetchConnections().then(reset)}
                >
                  Couldn't load. Retry
                </button>
              </li>
            )}
          >
            <Loading>
              <ConnectedProviders />
            </Loading>
          </Errored>
        </ul>
      </CollapsiblePanel>
    </Collapsible>
  );
}

function ConnectedProviders() {
  const connections = useConnections();
  const connected = () =>
    providers.filter((provider) => connections.data.some((c) => c.provider === provider.id));

  return (
    <For each={connected()}>
      {(provider) => (
        <li>
          <Link
            to="/providers/$provider"
            params={{ provider: provider.id }}
            class={sidebarItemClass}
          >
            <ProviderLogo provider={provider} class="-mx-0.5 size-5" />
            {provider.name}
          </Link>
        </li>
      )}
    </For>
  );
}
