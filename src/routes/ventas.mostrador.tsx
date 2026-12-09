import { createFileRoute } from '@tanstack/react-router';
import { VentaRapidaPage } from '@/features/mostrador/components/VentaRapidaPage';

export const Route = createFileRoute('/ventas/mostrador')({ component: VentaRapidaPage });
