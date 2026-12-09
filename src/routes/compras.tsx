import { createFileRoute } from '@tanstack/react-router';
import { ClipboardList, Receipt } from 'lucide-react';
import { ModuleLayout } from '@/shared/components/ModuleNav';

const ITEMS = [
  { to: '/compras', label: 'Compras', icon: Receipt, exact: true },
  { to: '/compras/por-pedir', label: 'Por pedir', icon: ClipboardList },
] as const;

export const Route = createFileRoute('/compras')({
  component: () => (
    <ModuleLayout
      title="Compras"
      description="Ingresos de mercadería y lo que falta por pedir."
      items={[...ITEMS]}
    />
  ),
});
