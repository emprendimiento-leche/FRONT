import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError, errorMessage } from './client';
import { qk } from './keys';
import { accionPorError, esRutaPublica, rutaInterna } from './session';

let navegar: (to: string) => void = () => {};
/** main.tsx registra aquí la navegación del router (evita una dependencia circular). */
export const registrarNavegacion = (fn: (to: string) => void) => {
  navegar = fn;
};

/** Sesión vencida -> /login (con la ruta de retorno); cambio de clave obligatorio -> /cambiar-password. */
function alErrorDeSesion(err: unknown) {
  const { pathname, search } = window.location;
  if (esRutaPublica(pathname)) return;
  const accion = accionPorError(err);
  if (accion === 'login') {
    if (pathname === '/login') return;
    queryClient.clear();
    const volver = rutaInterna(pathname + search);
    navegar(volver ? `/login?redirect=${encodeURIComponent(volver)}` : '/login');
  } else if (accion === 'cambiar-password' && pathname !== '/cambiar-password') {
    navegar('/cambiar-password');
  }
}

export const queryClient: QueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // No reintentar errores del cliente (400-499): no se arreglan solos.
      retry: (n, err) => !(err instanceof ApiError && err.status < 500) && n < 2,
    },
  },
  // Toast de error para toda escritura que falle (403 -> "No tienes permiso...").
  mutationCache: new MutationCache({
    onError: (err) => {
      if (accionPorError(err)) alErrorDeSesion(err);
      else toast.error(errorMessage(err));
    },
  }),
  queryCache: new QueryCache({
    onError: (err, query) => {
      // El usuario (`me`) lo gestiona la guardia de navegación.
      if (query.queryKey[0] === qk.me[0]) return;
      alErrorDeSesion(err);
    },
  }),
});
