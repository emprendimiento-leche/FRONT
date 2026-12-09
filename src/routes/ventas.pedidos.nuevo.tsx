import { createFileRoute } from '@tanstack/react-router';
import { NuevoPedidoPage } from '@/features/pedidos/components/NuevoPedidoPage';

export const Route = createFileRoute('/ventas/pedidos/nuevo')({ component: NuevoPedidoPage });
