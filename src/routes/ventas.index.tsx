import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/ventas/')({
  beforeLoad: () => {
    throw redirect({ to: '/ventas/tablero', replace: true });
  },
});
