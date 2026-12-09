import { createFileRoute } from '@tanstack/react-router';
import { PedidosReportePage } from '@/features/reportes/components/PedidosReportePage';

export const Route = createFileRoute('/reportes/pedidos')({ component: PedidosReportePage });
