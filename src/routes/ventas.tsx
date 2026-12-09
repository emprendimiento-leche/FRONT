import { createFileRoute } from '@tanstack/react-router';
import { ClipboardList, HandCoins, LayoutDashboard, Store, Users } from 'lucide-react';
import { ModuleLayout } from '@/shared/components/ModuleNav';

const ITEMS = [
  { to: '/ventas/tablero', label: 'Tablero', icon: LayoutDashboard },
  { to: '/ventas/nueva', label: 'Nueva venta', icon: Store },
  { to: '/ventas/pedidos', label: 'Pedidos', icon: ClipboardList },
  { to: '/ventas/clientes', label: 'Clientes', icon: Users },
  { to: '/ventas/cobranzas', label: 'Por cobrar', icon: HandCoins },
] as const;

export const Route = createFileRoute('/ventas')({
  component: () => (
    <ModuleLayout
      title="Ventas"
      description="Nueva venta, pedidos, clientes y cobranzas."
      items={[...ITEMS]}
    />
  ),
});
