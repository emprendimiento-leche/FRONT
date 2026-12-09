import { createFileRoute } from '@tanstack/react-router';
import { CompraDetallePage } from '@/features/compras/components/CompraDetallePage';

export const Route = createFileRoute('/compras/$id')({ component: CompraDetallePage });
