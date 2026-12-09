import { createFileRoute, redirect } from '@tanstack/react-router';

// Ruta antigua: se conserva para no romper marcadores.
export const Route = createFileRoute('/proveedores')({
  beforeLoad: () => {
    throw redirect({ to: '/catalogo/proveedores', replace: true });
  },
});
