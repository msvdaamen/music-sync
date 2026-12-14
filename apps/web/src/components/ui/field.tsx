import type { JSX } from '@solidjs/web';
import {
  Field as FieldPrimitive,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@ui-sdk/solid/field';
import { type ComponentProps, omit, Show } from 'solid-js';

export type FieldProps = Omit<ComponentProps<typeof FieldPrimitive>, 'class' | 'children'> & {
  label: string;
  description?: string;
  // Shown under the control; any message marks the field invalid.
  error?: string;
  invalid?: boolean;
  class?: JSX.ClassValue;
  children: JSX.Element;
};

export function Field(props: FieldProps) {
  const rest = omit(props, 'label', 'description', 'error', 'class', 'children', 'invalid');
  return (
    <FieldPrimitive
      {...rest}
      invalid={props.error ? true : props.invalid}
      class={['flex min-w-0 flex-col gap-2', props.class]}
    >
      <FieldLabel class="w-fit text-sm font-medium text-foreground data-disabled:opacity-55">
        {props.label}
      </FieldLabel>
      {props.children}
      <Show when={props.description}>
        {(description) => (
          <FieldDescription class="text-sm text-muted-foreground">{description()}</FieldDescription>
        )}
      </Show>
      <Show when={props.error}>
        {(error) => (
          <FieldError match class="text-sm text-destructive">
            {error()}
          </FieldError>
        )}
      </Show>
    </FieldPrimitive>
  );
}

// Richer help than `description`, like a list; screen readers read it with the control.
export function FieldHint(props: { class?: JSX.ClassValue; children: JSX.Element }) {
  return (
    <FieldDescription
      class={['text-sm text-muted-foreground', props.class]}
      render={(attributes) => <div {...attributes} />}
    >
      {props.children}
    </FieldDescription>
  );
}
