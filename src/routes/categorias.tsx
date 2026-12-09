import { createFileRoute } from '@tanstack/react-router';
import { CategoriasPage } from '@/features/categorias/components/CategoriasPage';

export const Route = createFileRoute('/categorias')({ component: CategoriasPage });
