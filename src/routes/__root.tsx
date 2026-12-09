import { createRootRoute, Outlet, useRouterState } from '@tanstack/react-router';
import { AppShell } from '@/shared/components/AppShell';
import { BannerSinConexion } from '@/shared/components/BannerSinConexion';

/** Rutas públicas: sin menú, sin sesión y sin llamadas a la API protegida. */
export const esRutaPublica = (pathname: string) => pathname.startsWith('/seguimiento/');

function Raiz() {
  const publica = useRouterState({ select: (s) => esRutaPublica(s.location.pathname) });
  return (
    <>
      <BannerSinConexion />
      {publica ? (
        <Outlet />
      ) : (
        <AppShell>
          <Outlet />
        </AppShell>
      )}
    </>
  );
}

export const Route = createRootRoute({ component: Raiz });
