import { createFileRoute } from '@tanstack/react-router';
import { VentasPage } from '@/features/reportes/components/VentasPage';

export const Route = createFileRoute('/reportes/ventas')({ component: VentasPage });
