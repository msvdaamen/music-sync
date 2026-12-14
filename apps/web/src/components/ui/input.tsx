import type { JSX } from '@solidjs/web';
import { Input as InputPrimitive } from '@ui-sdk/solid/input';
import { type ComponentProps, omit } from 'solid-js';

// Shared with PasswordInput, whose box is a wrapper around the native input.
export const inputBox = [
  'w-full rounded-lg border border-input bg-background text-base text-foreground shadow-xs transition-[border-color,box-shadow] sm:text-[0.9375rem]',
  'in-data-invalid:border-destructive',
  'data-disabled:cursor-not-allowed data-disabled:opacity-55',
];

export const inputFocus =
  'outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 in-data-invalid:focus-visible:ring-destructive/20';

export type InputProps = Omit<ComponentProps<typeof InputPrimitive>, 'class'> & {
  class?: JSX.ClassValue;
};

export function Input(props: InputProps) {
  const rest = omit(props, 'class');
  return (
    <InputPrimitive
      {...rest}
      class={[inputBox, inputFocus, 'h-10 px-3 placeholder:text-muted-foreground', props.class]}
    />
  );
}
