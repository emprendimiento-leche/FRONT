import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { z } from 'zod';
import { KardexTab } from '@/features/inventario/components/KardexTab';

const search = z.object({
  producto: z.coerce.number().int().positive().optional().catch(undefined),
});

function KardexRoute() {
  const { producto } = Route.useSearch();
  const navigate = useNavigate({ from: '/inventario/kardex' });
  return (
    <KardexTab
      productoId={producto}
      onProducto={(id) => void navigate({ search: { producto: id }, replace: true })}
    />
  );
}

export const Route = createFileRoute('/inventario/kardex')({
  validateSearch: search,
  component: KardexRoute,
});
