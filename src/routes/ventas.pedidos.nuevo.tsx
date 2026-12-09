import { createFileRoute, redirect } from '@tanstack/react-router';

// Ruta antigua (Nuevo pedido): se conserva para no romper marcadores.
export const Route = createFileRoute('/ventas/pedidos/nuevo')({
  beforeLoad: () => {
    throw redirect({ to: '/ventas/nueva', search: { entrega: 'retiro' }, replace: true });
  },
});
