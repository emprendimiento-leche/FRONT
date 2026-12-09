import { createFileRoute, redirect } from '@tanstack/react-router';
import { z } from 'zod';
import { destinoInventarioLegado } from '@/shared/lib/redirects';

// Compatibilidad con `/inventario?tab=...&producto=...`.
const search = z.object({
  tab: z.enum(['stock', 'lotes', 'kardex']).catch('stock'),
  producto: z.coerce.number().int().positive().optional().catch(undefined),
});

export const Route = createFileRoute('/inventario/')({
  validateSearch: search,
  beforeLoad: ({ search }) => {
    throw redirect({ ...destinoInventarioLegado(search), replace: true });
  },
});
