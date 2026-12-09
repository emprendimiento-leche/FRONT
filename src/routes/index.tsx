import { createFileRoute } from '@tanstack/react-router';
import { InicioPage } from '@/features/auth/components/InicioPage';

export const Route = createFileRoute('/')({ component: InicioPage });
