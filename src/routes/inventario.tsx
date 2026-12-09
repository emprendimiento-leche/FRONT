import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { InventarioPage } from '@/features/inventario/components/InventarioPage';

const search = z.object({
  tab: z.enum(['stock', 'lotes', 'kardex']).catch('stock'),
  producto: z.coerce.number().int().positive().optional().catch(undefined),
});

export const Route = createFileRoute('/inventario')({
  validateSearch: search,
  component: InventarioPage,
});
