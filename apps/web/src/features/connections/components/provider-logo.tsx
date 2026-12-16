import type { JSX } from '@solidjs/web';
import type { Provider } from '../utils/providers';

// Decorative: callers show the provider's name next to it.
export function ProviderLogo(props: { provider: Provider; class?: JSX.ClassValue }) {
  return (
    <img
      src={props.provider.logo}
      alt=""
      class={['shrink-0 rounded-[23%] ring-1 ring-foreground/10', props.class]}
    />
  );
}
