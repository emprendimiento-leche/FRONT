import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { TableroPage } from '@/features/pedidos/components/TableroPage';

const search = z.object({
  tipo: z.enum(['despacho', 'retiro']).default('despacho').catch('despacho'),
});

export const Route = createFileRoute('/ventas/tablero')({
  validateSearch: search,
  component: TableroPage,
});
