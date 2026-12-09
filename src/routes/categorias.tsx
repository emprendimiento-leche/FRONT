import { createFileRoute, redirect } from '@tanstack/react-router';

// Ruta antigua: se conserva para no romper marcadores.
export const Route = createFileRoute('/categorias')({
  beforeLoad: () => {
    throw redirect({ to: '/catalogo/categorias', replace: true });
  },
});
