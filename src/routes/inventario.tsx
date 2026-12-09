import { createFileRoute } from '@tanstack/react-router';
import { Boxes, History, Layers } from 'lucide-react';
import { ModuleLayout } from '@/shared/components/ModuleNav';

const ITEMS = [
  { to: '/inventario/stock', label: 'Stock', icon: Boxes },
  { to: '/inventario/lotes', label: 'Lotes', icon: Layers },
  { to: '/inventario/kardex', label: 'Movimientos', icon: History },
] as const;

export const Route = createFileRoute('/inventario')({
  component: () => (
    <ModuleLayout
      title="Inventario"
      description="Existencias, lotes y movimientos."
      items={[...ITEMS]}
    />
  ),
});
