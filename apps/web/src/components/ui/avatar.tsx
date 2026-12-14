import type { JSX } from '@solidjs/web';
import {
  Avatar as AvatarPrimitive,
  AvatarFallback as AvatarFallbackPrimitive,
  AvatarImage as AvatarImagePrimitive,
} from '@ui-sdk/solid/avatar';
import { type ComponentProps, omit } from 'solid-js';

type WithClass<T> = Omit<T, 'class'> & { class?: JSX.ClassValue };

export type AvatarShape = 'circle' | 'square';

export function Avatar(
  props: WithClass<ComponentProps<typeof AvatarPrimitive>> & { shape?: AvatarShape },
) {
  const rest = omit(props, 'class', 'shape');
  return (
    <AvatarPrimitive
      {...rest}
      class={[
        'relative inline-flex size-8 shrink-0 overflow-hidden bg-primary text-primary-foreground select-none',
        props.shape === 'square' ? 'rounded-lg' : 'rounded-full',
        props.class,
      ]}
    />
  );
}

export function AvatarImage(props: WithClass<ComponentProps<typeof AvatarImagePrimitive>>) {
  const rest = omit(props, 'class');
  return <AvatarImagePrimitive {...rest} class={['size-full object-cover', props.class]} />;
}

export function AvatarFallback(props: WithClass<ComponentProps<typeof AvatarFallbackPrimitive>>) {
  const rest = omit(props, 'class');
  return (
    <AvatarFallbackPrimitive
      {...rest}
      class={['grid size-full place-items-center text-[0.8em] font-medium', props.class]}
    />
  );
}
