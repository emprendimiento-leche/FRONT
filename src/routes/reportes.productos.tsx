import { createFileRoute } from '@tanstack/react-router';
import { ProductosPage } from '@/features/reportes/components/ProductosPage';

export const Route = createFileRoute('/reportes/productos')({ component: ProductosPage });
