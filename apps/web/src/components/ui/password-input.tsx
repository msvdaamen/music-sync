import type { JSX } from '@solidjs/web';
import {
  PasswordInput as PasswordInputPrimitive,
  PasswordInputControl,
  PasswordInputToggle,
} from '@ui-sdk/solid/password-input';
import Eye from '@lucide/solid/icons/eye';
import EyeOff from '@lucide/solid/icons/eye-off';
import { type ComponentProps, omit } from 'solid-js';
import { inputBox } from './input';

export type PasswordInputProps = Omit<
  ComponentProps<typeof PasswordInputPrimitive>,
  'class' | 'children' | 'onBlur'
> & {
  placeholder?: string;
  onBlur?: (event: FocusEvent) => void;
  class?: JSX.ClassValue;
};

export function PasswordInput(props: PasswordInputProps) {
  const rest = omit(props, 'class', 'placeholder', 'onBlur');
  return (
    <PasswordInputPrimitive
      {...rest}
      class={[
        inputBox,
        'flex h-10 items-center pe-1',
        'has-[input:focus]:border-ring has-[input:focus]:ring-3 has-[input:focus]:ring-ring/20 in-data-invalid:has-[input:focus]:ring-destructive/20',
        props.class,
      ]}
    >
      <PasswordInputControl
        placeholder={props.placeholder}
        onBlur={(event) => props.onBlur?.(event)}
        class="h-full min-w-0 flex-1 bg-transparent ps-3 outline-none placeholder:text-muted-foreground"
      />
      <PasswordInputToggle
        aria-label="Show password"
        class="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        {(state) => (state.visible ? <EyeOff class="size-4" /> : <Eye class="size-4" />)}
      </PasswordInputToggle>
    </PasswordInputPrimitive>
  );
}
