import { createFileRoute } from '@tanstack/react-router';
import { ClientesPage } from '@/features/clientes/components/ClientesPage';

export const Route = createFileRoute('/ventas/clientes')({ component: ClientesPage });
