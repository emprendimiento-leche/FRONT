import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { toast } from 'sonner';
import './index.css';
import '@/shared/lib/zod';
import { ApiError, errorMessage } from '@/shared/api/client';
import { AvisoActualizacion } from '@/shared/components/AvisoActualizacion';
import { Toaster } from '@/shared/ui/sonner';
import { routeTree } from './routeTree.gen';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // No reintentar errores del cliente (400-499): no se arreglan solos.
      retry: (n, err) => !(err instanceof ApiError && err.status < 500) && n < 2,
    },
  },
  // Toast de error para toda escritura que falle (403 -> "No tienes permiso...").
  mutationCache: new MutationCache({ onError: (err) => toast.error(errorMessage(err)) }),
  queryCache: new QueryCache(),
});

const router = createRouter({ routeTree, defaultPreload: 'intent' });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const root = document.getElementById('root');
if (!root) throw new Error('Falta #root');

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <AvisoActualizacion />
      <Toaster position="top-center" richColors closeButton />
    </QueryClientProvider>
  </StrictMode>,
);
