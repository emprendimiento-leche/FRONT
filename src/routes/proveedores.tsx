import { createFileRoute } from '@tanstack/react-router';
import { ProveedoresPage } from '@/features/proveedores/components/ProveedoresPage';

export const Route = createFileRoute('/proveedores')({ component: ProveedoresPage });
