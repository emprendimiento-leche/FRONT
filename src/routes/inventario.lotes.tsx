import { createFileRoute } from '@tanstack/react-router';
import { LotesTab } from '@/features/inventario/components/LotesTab';

export const Route = createFileRoute('/inventario/lotes')({ component: LotesTab });
