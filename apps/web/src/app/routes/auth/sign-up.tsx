import { createFileRoute, useNavigate } from '@tanstack/solid-router';
import { AuthHeading } from '@/features/auth/components/auth-heading';
import { SignUpForm } from '@/features/auth/components/sign-up-form';

export const Route = createFileRoute('/auth/sign-up')({
  component: SignUpPage,
});

function SignUpPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();

  return (
    <div class="flex flex-col gap-8">
      <AuthHeading title="Create your account">
        Bring every streaming service together in one library.
      </AuthHeading>
      <SignUpForm
        redirect={search().redirect}
        onSuccess={() => navigate({ href: search().redirect ?? '/' })}
      />
    </div>
  );
}
