import { createFileRoute } from '@tanstack/react-router';
import { ReportesLayout } from '@/features/reportes/components/ReportesLayout';
import { periodoSearch } from '@/features/reportes/hooks/usePeriodo';

export const Route = createFileRoute('/reportes')({
  validateSearch: periodoSearch,
  component: ReportesLayout,
});
