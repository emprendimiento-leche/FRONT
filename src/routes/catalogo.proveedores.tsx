import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { ProveedoresPage } from '@/features/proveedores/components/ProveedoresPage';

export const Route = createFileRoute('/catalogo/proveedores')({
  validateSearch: z.object({ q: z.string().optional() }),
  component: () => <ProveedoresPage qInicial={Route.useSearch().q} />,
});
