import { createFileRoute, redirect } from '@tanstack/react-router';

// Ruta antigua (Venta rápida): se conserva para no romper marcadores.
export const Route = createFileRoute('/ventas/mostrador')({
  beforeLoad: () => {
    throw redirect({ to: '/ventas/nueva', search: { entrega: 'ahora' }, replace: true });
  },
});
