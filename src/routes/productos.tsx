import { createFileRoute, redirect } from '@tanstack/react-router';

// Ruta antigua: se conserva para no romper marcadores.
export const Route = createFileRoute('/productos')({
  beforeLoad: () => {
    throw redirect({ to: '/catalogo/productos', replace: true });
  },
});
