import { createFileRoute } from '@tanstack/react-router';
import { CobranzasPage } from '@/features/pagos/components/CobranzasPage';

export const Route = createFileRoute('/ventas/cobranzas')({ component: CobranzasPage });
