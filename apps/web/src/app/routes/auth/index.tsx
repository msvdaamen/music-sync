import { createFileRoute, redirect } from '@tanstack/solid-router';

export const Route = createFileRoute('/auth/')({
  beforeLoad: ({ search }) => {
    throw redirect({ to: '/auth/sign-in', search });
  },
});
