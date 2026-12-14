import { Link } from '@tanstack/solid-router';
import { createSignal } from 'solid-js';
import { z } from 'zod';
import { FormError } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldHint } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { createZodForm } from '@/lib/form';
import { signUp } from '../api/sign-up';
import { authErrorMessage, isEmailTaken } from '../utils/auth-errors';
import { PasswordRequirements, passwordRules } from './password-requirements';

const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(100, 'Use at most 100 characters.'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address.')
    .pipe(z.email('Enter an email address like you@example.com.')),
  password: passwordRules.reduce(
    (schema, rule) => schema.refine(rule.test, rule.message),
    z.string().max(128, 'Use at most 128 characters.'),
  ),
});

export function SignUpForm(props: { redirect?: string; onSuccess: () => Promise<void> | void }) {
  const [formError, setFormError] = createSignal<string | null>(null);
  const [takenEmail, setTakenEmail] = createSignal<string | null>(null);

  const form = createZodForm({
    schema: signUpSchema,
    defaultValues: { name: '', email: '', password: '' },
    onSubmit: async (values) => {
      setFormError(null);
      const { error } = await signUp(values);
      if (error) {
        if (isEmailTaken(error)) setTakenEmail(values.email.toLowerCase());
        else setFormError(authErrorMessage(error));
        return;
      }
      await props.onSuccess();
    },
  });

  const name = form.field('name');
  const email = form.field('email');
  const password = form.field('password');

  const emailError = () =>
    email.value().trim().toLowerCase() === takenEmail()
      ? 'An account with this email already exists. Sign in instead.'
      : email.error();

  return (
    <>
      <form
        novalidate
        class="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          void form.submit(event.currentTarget);
        }}
      >
        <FormError message={formError()} />

        <Field name="name" label="Name" error={name.error()}>
          <Input
            autocomplete="name"
            placeholder="Alex Rivera"
            value={name.value()}
            onValueChange={(value) => name.setValue(value)}
            onBlur={(event) => name.blur(event)}
          />
        </Field>

        <Field name="email" label="Email" error={emailError()}>
          <Input
            inputmode="email"
            autocomplete="email"
            spellcheck={false}
            placeholder="you@example.com"
            value={email.value()}
            onValueChange={(value) => email.setValue(value)}
            onBlur={(event) => email.blur(event)}
          />
        </Field>

        <Field name="password" label="Password" invalid={Boolean(password.error())}>
          <PasswordInput
            autoComplete="new-password"
            value={password.value()}
            onValueChange={(value) => password.setValue(value)}
            onBlur={(event) => password.blur(event)}
          />
          <FieldHint class="mt-1">
            <PasswordRequirements password={password.value()} invalid={Boolean(password.error())} />
          </FieldHint>
        </Field>

        <Button type="submit" class="w-full" loading={form.pending()}>
          Create account
        </Button>
      </form>

      <p class="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          to="/auth/sign-in"
          search={{ redirect: props.redirect }}
          class="font-medium text-foreground underline underline-offset-4 hover:text-primary"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
