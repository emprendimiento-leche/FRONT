import { createFileRoute } from '@tanstack/react-router';
import { ComprasPage } from '@/features/compras/components/ComprasPage';

export const Route = createFileRoute('/compras/')({ component: ComprasPage });
