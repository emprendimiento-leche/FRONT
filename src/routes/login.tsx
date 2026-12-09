import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { LoginPage } from '@/features/auth/components/LoginPage';
import { rutaInterna } from '@/shared/api/session';

const search = z.object({
  redirect: z.unknown().transform(rutaInterna).optional(),
});

export const Route = createFileRoute('/login')({ validateSearch: search, component: LoginPage });
