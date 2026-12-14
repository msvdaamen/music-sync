import { useQueryClient } from '@tanstack/solid-query';
import { createFileRoute, Link, useNavigate } from '@tanstack/solid-router';
import { createSignal } from 'solid-js';
import { z } from 'zod';
import { AuthHeading } from '../../components/auth/auth-heading';
import { FormError } from '../../components/ui/alert';
import { Button } from '../../components/ui/button';
import { Checkbox } from '../../components/ui/checkbox';
import { Field } from '../../components/ui/field';
import { Input } from '../../components/ui/input';
import { PasswordInput } from '../../components/ui/password-input';
import { authClient } from '../../lib/auth';
import { authErrorMessage } from '../../lib/auth-errors';
import { createZodForm } from '../../lib/form';

export const Route = createFileRoute('/auth/sign-in')({
  component: SignIn,
});

const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address.')
    .pipe(z.email('Enter an email address like you@example.com.')),
  password: z.string().min(1, 'Enter your password.'),
  rememberMe: z.boolean(),
});

function SignIn() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [formError, setFormError] = createSignal<string | null>(null);

  const form = createZodForm({
    schema: signInSchema,
    defaultValues: { email: '', password: '', rememberMe: true },
    onSubmit: async (values) => {
      setFormError(null);
      const { error } = await authClient.signIn.email(values);
      if (error) {
        setFormError(authErrorMessage(error));
        return;
      }
      // Drop everything cached for the previous (or no) user.
      queryClient.clear();
      await navigate({ href: search().redirect ?? '/' });
    },
  });

  const email = form.field('email');
  const password = form.field('password');
  const rememberMe = form.field('rememberMe');

  return (
    <div class="flex flex-col gap-8">
      <AuthHeading title="Welcome back">
        Sign in to keep your playlists and library in sync.
      </AuthHeading>

      <form
        novalidate
        class="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          void form.submit(event.currentTarget);
        }}
      >
        <FormError message={formError()} />

        <Field name="email" label="Email" error={email.error()}>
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

        <Field name="password" label="Password" error={password.error()}>
          <PasswordInput
            autoComplete="current-password"
            value={password.value()}
            onValueChange={(value) => password.setValue(value)}
            onBlur={(event) => password.blur(event)}
          />
        </Field>

        <Checkbox
          name="rememberMe"
          checked={rememberMe.value()}
          onCheckedChange={(checked) => rememberMe.setValue(checked === true)}
        >
          Keep me signed in
        </Checkbox>

        <Button type="submit" class="w-full" loading={form.pending()}>
          Sign in
        </Button>
      </form>

      <p class="text-center text-sm text-muted-foreground">
        New to Music Sync?{' '}
        <Link
          to="/auth/sign-up"
          search={{ redirect: search().redirect }}
          class="font-medium text-foreground underline underline-offset-4 hover:text-primary"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
