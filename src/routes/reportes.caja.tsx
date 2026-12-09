import { createFileRoute } from '@tanstack/react-router';
import { CajaPage } from '@/features/reportes/components/CajaPage';

export const Route = createFileRoute('/reportes/caja')({ component: CajaPage });
