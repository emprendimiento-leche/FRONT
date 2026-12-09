import { createFileRoute } from '@tanstack/react-router';
import { ReportesIndex } from '@/features/reportes/components/ReportesIndex';

export const Route = createFileRoute('/reportes/')({ component: ReportesIndex });
