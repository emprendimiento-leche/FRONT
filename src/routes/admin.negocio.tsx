import { createFileRoute } from '@tanstack/react-router';
import { NegocioPage } from '@/features/admin/components/NegocioPage';

export const Route = createFileRoute('/admin/negocio')({ component: NegocioPage });
