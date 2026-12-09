import { createFileRoute } from '@tanstack/react-router';
import { CambiarPasswordPage } from '@/features/auth/components/CambiarPasswordPage';

export const Route = createFileRoute('/cambiar-password')({ component: CambiarPasswordPage });
