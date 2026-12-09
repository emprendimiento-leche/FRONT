import { createFileRoute } from '@tanstack/react-router';
import { PorPedirPage } from '@/features/compras/components/PorPedirPage';

export const Route = createFileRoute('/compras/por-pedir')({ component: PorPedirPage });
