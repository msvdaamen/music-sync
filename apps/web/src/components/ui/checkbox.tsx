import type { JSX } from '@solidjs/web';
import { Checkbox as CheckboxPrimitive, CheckboxIndicator } from '@ui-sdk/solid/checkbox';
import Check from '@lucide/solid/icons/check';
import Minus from '@lucide/solid/icons/minus';
import { type ComponentProps, omit } from 'solid-js';

export type CheckboxProps = Omit<ComponentProps<typeof CheckboxPrimitive>, 'class' | 'children'> & {
  class?: JSX.ClassValue;
  // The label text; the whole row is clickable.
  children: JSX.Element;
};

export function Checkbox(props: CheckboxProps) {
  const rest = omit(props, 'class', 'children');
  return (
    <label
      class={[
        'inline-flex w-fit cursor-pointer items-center gap-2.5 text-sm text-foreground select-none has-data-disabled:cursor-not-allowed has-data-disabled:opacity-55',
        props.class,
      ]}
    >
      <CheckboxPrimitive
        {...rest}
        class={[
          'grid size-[1.125rem] shrink-0 cursor-pointer place-items-center rounded-[0.3125rem] border border-input bg-background shadow-xs transition-colors outline-none',
          'focus-visible:ring-3 focus-visible:ring-ring/30',
          'data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground',
          'data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground',
        ]}
      >
        <CheckboxIndicator>
          {(state) =>
            state.indeterminate ? (
              <Minus class="size-3.5" stroke-width={3} />
            ) : (
              <Check class="size-3.5" stroke-width={3} />
            )
          }
        </CheckboxIndicator>
      </CheckboxPrimitive>
      {props.children}
    </label>
  );
}
