import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { NuevaCompraPage } from '@/features/compras/components/NuevaCompraPage';

// `?pedir=id:cantidad,...` pre-llena los productos (lo que falta por pedir).
const search = z.object({ pedir: z.string().optional().catch(undefined) });

export const Route = createFileRoute('/compras/nueva')({
  validateSearch: search,
  component: function NuevaCompra() {
    const { pedir } = Route.useSearch();
    return <NuevaCompraPage pedir={pedir} />;
  },
});
