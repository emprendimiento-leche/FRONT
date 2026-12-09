import { createFileRoute } from '@tanstack/react-router';
import { PedidosPage } from '@/features/pedidos/components/PedidosPage';

export const Route = createFileRoute('/ventas/pedidos/')({ component: PedidosPage });
