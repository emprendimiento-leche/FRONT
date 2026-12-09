import { createFileRoute } from '@tanstack/react-router';
import { ProductosPage } from '@/features/productos/components/ProductosPage';

export const Route = createFileRoute('/catalogo/productos')({ component: ProductosPage });
