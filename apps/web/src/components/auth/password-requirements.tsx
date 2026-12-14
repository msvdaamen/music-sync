import { For, Show } from 'solid-js';
import Circle from '@lucide/solid/icons/circle';
import CircleCheck from '@lucide/solid/icons/circle-check';
import CircleX from '@lucide/solid/icons/circle-x';

export const passwordRules = [
  {
    label: 'At least 8 characters',
    message: 'Use at least 8 characters.',
    test: (password: string) => password.length >= 8,
  },
  {
    label: 'A number',
    message: 'Add at least one number.',
    test: (password: string) => /\d/.test(password),
  },
  {
    label: 'Uppercase and lowercase letters',
    message: 'Mix uppercase and lowercase letters.',
    test: (password: string) => /[a-z]/.test(password) && /[A-Z]/.test(password),
  },
];

// Marks unmet rules in red once `invalid`, in place of an error message under the field.
export function PasswordRequirements(props: { password: string; invalid?: boolean }) {
  return (
    <ul aria-label="Password requirements" class="flex flex-col gap-1.5 text-sm">
      <For each={passwordRules}>
        {(rule) => (
          <li
            class={[
              'flex items-center gap-2 transition-colors',
              rule.test(props.password)
                ? 'text-foreground'
                : props.invalid
                  ? 'text-destructive'
                  : 'text-muted-foreground',
            ]}
          >
            <Show
              when={rule.test(props.password)}
              fallback={
                <>
                  {props.invalid ? (
                    <CircleX class="size-4 shrink-0" />
                  ) : (
                    <Circle class="size-4 shrink-0" />
                  )}
                  <span class="sr-only">To do:</span>
                </>
              }
            >
              <CircleCheck class="size-4 shrink-0 text-primary" />
              <span class="sr-only">Done:</span>
            </Show>
            {rule.label}
          </li>
        )}
      </For>
    </ul>
  );
}
