import { createFileRoute } from '@tanstack/react-router';
import { StockTab } from '@/features/inventario/components/StockTab';

export const Route = createFileRoute('/inventario/stock')({ component: StockTab });
