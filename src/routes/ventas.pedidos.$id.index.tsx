import { createFileRoute } from '@tanstack/react-router';
import { PedidoDetallePage } from '@/features/pedidos/components/PedidoDetallePage';

export const Route = createFileRoute('/ventas/pedidos/$id/')({ component: PedidoDetallePage });
