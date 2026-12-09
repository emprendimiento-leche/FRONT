import { createFileRoute } from '@tanstack/react-router';
import { ActividadPage } from '@/features/admin/components/ActividadPage';

export const Route = createFileRoute('/admin/actividad')({ component: ActividadPage });
