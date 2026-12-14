import { createFileRoute, useNavigate } from '@tanstack/solid-router';
import { AuthHeading } from '@/features/auth/components/auth-heading';
import { SignInForm } from '@/features/auth/components/sign-in-form';

export const Route = createFileRoute('/auth/sign-in')({
  component: SignInPage,
});

function SignInPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();

  return (
    <div class="flex flex-col gap-8">
      <AuthHeading title="Welcome back">
        Sign in to keep your playlists and library in sync.
      </AuthHeading>
      <SignInForm
        redirect={search().redirect}
        onSuccess={() => navigate({ href: search().redirect ?? '/' })}
      />
    </div>
  );
}
