import { createFileRoute } from '@tanstack/react-router';
import { InventarioReportePage } from '@/features/reportes/components/InventarioReportePage';

export const Route = createFileRoute('/reportes/inventario')({ component: InventarioReportePage });
