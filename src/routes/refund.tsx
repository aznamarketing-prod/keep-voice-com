import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/refund')({
  beforeLoad: () => {
    throw redirect({ to: '/support', statusCode: 301 });
  },
  component: () => null,
});
