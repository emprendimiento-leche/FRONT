import { createFileRoute } from '@tanstack/react-router';
import { SeguimientoPage } from '@/features/seguimiento/components/SeguimientoPage';

export const Route = createFileRoute('/seguimiento/$token')({ component: SeguimientoPage });
