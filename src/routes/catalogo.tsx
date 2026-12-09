import { createFileRoute } from '@tanstack/react-router';
import { Package, Tags, Truck } from 'lucide-react';
import { ModuleLayout } from '@/shared/components/ModuleNav';

const ITEMS = [
  { to: '/catalogo/productos', label: 'Productos', icon: Package },
  { to: '/catalogo/categorias', label: 'Categorías', icon: Tags },
  { to: '/catalogo/proveedores', label: 'Proveedores', icon: Truck },
] as const;

export const Route = createFileRoute('/catalogo')({
  component: () => (
    <ModuleLayout
      title="Catálogo"
      description="Productos, categorías y proveedores."
      items={[...ITEMS]}
    />
  ),
});
