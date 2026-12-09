import { createFileRoute } from '@tanstack/react-router';
import { EditarPedidoPage } from '@/features/pedidos/components/EditarPedidoPage';

export const Route = createFileRoute('/ventas/pedidos/$id/editar')({ component: EditarPedidoPage });
