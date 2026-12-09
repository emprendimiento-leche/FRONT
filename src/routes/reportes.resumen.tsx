import { createFileRoute } from '@tanstack/react-router';
import { ResumenPage } from '@/features/reportes/components/ResumenPage';

export const Route = createFileRoute('/reportes/resumen')({ component: ResumenPage });
