import { createFileRoute } from '@tanstack/react-router';
import { NuevaCompraPage } from '@/features/compras/components/NuevaCompraPage';

export const Route = createFileRoute('/compras/nueva')({ component: NuevaCompraPage });
