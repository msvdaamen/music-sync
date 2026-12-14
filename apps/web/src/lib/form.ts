import { createMemo, createSignal, createStore } from 'solid-js';
import type { z } from 'zod';

type FormOptions<TSchema extends z.ZodObject> = {
  schema: TSchema;
  defaultValues: z.input<TSchema>;
  onSubmit: (values: z.output<TSchema>) => Promise<void> | void;
};

export function createZodForm<TSchema extends z.ZodObject>(options: FormOptions<TSchema>) {
  type Values = z.input<TSchema>;
  type Name = keyof Values & string;

  // Stores of a generic type don't satisfy createStore's NoFn check, so keep them as records.
  const [values, setValues] = createStore<Record<string, unknown>>(
    structuredClone(options.defaultValues as Record<string, unknown>),
  );
  const [blurred, setBlurred] = createStore<Record<string, boolean>>({});
  const [submitted, setSubmitted] = createSignal(false);
  const [pending, setPending] = createSignal(false);

  const errors = createMemo(() => {
    const result = options.schema.safeParse({ ...values });
    const firstErrors: Partial<Record<Name, string>> = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const name = issue.path[0] as Name | undefined;
        if (name !== undefined && !(name in firstErrors)) firstErrors[name] = issue.message;
      }
    }
    return firstErrors;
  });

  function field<TName extends Name>(name: TName) {
    return {
      value: () => values[name] as Values[TName],
      // Errors wait until the person leaves the field or submits, then update as they type.
      error: () => (blurred[name] || submitted() ? errors()[name] : undefined),
      setValue: (value: Values[TName]) =>
        setValues((draft) => {
          draft[name] = value;
        }),
      blur: (event?: FocusEvent) => {
        // Showing the error now would push the submit button down mid-click, so
        // the click would miss it; the submit shows every error anyway.
        const next = event?.relatedTarget;
        if (next instanceof HTMLButtonElement && next.type === 'submit') return;
        setBlurred((draft) => {
          draft[name] = true;
        });
      },
    };
  }

  async function submit(formElement: HTMLFormElement) {
    if (pending()) return;
    setSubmitted(true);
    const result = options.schema.safeParse({ ...values });
    if (!result.success) {
      // aria-invalid lands on the next render, so wait a frame before looking for it.
      requestAnimationFrame(() =>
        formElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setPending(true);
    try {
      await options.onSubmit(result.data);
    } finally {
      setPending(false);
    }
  }

  return { field, submit, pending };
}
