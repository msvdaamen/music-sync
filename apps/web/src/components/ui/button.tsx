import type { JSX } from '@solidjs/web';
import {
  Button as ButtonPrimitive,
  type ButtonProps as PrimitiveProps,
} from '@ui-sdk/solid/button';
import { omit, Show } from 'solid-js';
import LoaderCircle from '@lucide/solid/icons/loader-circle';

const variants = {
  solid: 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90',
  outline: 'border border-border bg-background text-foreground shadow-xs hover:bg-muted',
  ghost: 'text-foreground hover:bg-muted',
};

const sizes = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-[0.9375rem]',
  lg: 'h-11 px-5 text-base',
};

export type ButtonProps = Omit<PrimitiveProps, 'class' | 'children'> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  // Shows a spinner and blocks presses, while keeping focus on the button.
  loading?: boolean;
  class?: JSX.ClassValue;
  children?: JSX.Element;
};

export function Button(props: ButtonProps) {
  const rest = omit(props, 'variant', 'size', 'loading', 'class', 'children', 'disabled');
  return (
    <ButtonPrimitive
      {...rest}
      disabled={props.disabled || props.loading}
      focusableWhenDisabled={props.loading || props.focusableWhenDisabled}
      aria-busy={props.loading ? 'true' : undefined}
      class={[
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-[background-color,color,box-shadow,opacity] outline-none select-none',
        'focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'data-disabled:cursor-not-allowed data-disabled:not-aria-busy:opacity-55 aria-busy:cursor-progress',
        variants[props.variant ?? 'solid'],
        sizes[props.size ?? 'md'],
        props.class,
      ]}
    >
      <Show when={props.loading}>
        <LoaderCircle class="size-4 shrink-0 animate-spin" />
      </Show>
      {props.children}
    </ButtonPrimitive>
  );
}
