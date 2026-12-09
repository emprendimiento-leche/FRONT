import { createRootRoute, Outlet, redirect, useRouterState } from '@tanstack/react-router';
import { fetchMe } from '@/features/auth/api/auth';
import { qk } from '@/shared/api/keys';
import { queryClient } from '@/shared/api/queryClient';
import { decidirAcceso, esRutaSinShell } from '@/shared/api/session';
import { AppShell } from '@/shared/components/AppShell';
import { BannerSinConexion } from '@/shared/components/BannerSinConexion';

function Raiz() {
  const sinShell = useRouterState({ select: (s) => esRutaSinShell(s.location.pathname) });
  return (
    <>
      <BannerSinConexion />
      {sinShell ? (
        <Outlet />
      ) : (
        <AppShell>
          <Outlet />
        </AppShell>
      )}
    </>
  );
}

export const Route = createRootRoute({
  // Guardia de sesión: toda ruta salvo el seguimiento público exige un usuario válido.
  beforeLoad: async ({ location }) => {
    const acceso = await decidirAcceso(location.pathname, location.href, () =>
      queryClient.ensureQueryData({ queryKey: qk.me, queryFn: fetchMe, staleTime: 5 * 60_000 }),
    );
    if (acceso?.tipo === 'login')
      throw redirect({ to: '/login', search: { redirect: acceso.redirect } });
    if (acceso?.tipo === 'cambiar-password') throw redirect({ to: '/cambiar-password' });
    if (acceso?.tipo === 'inicio') throw redirect({ to: '/' });
  },
  component: Raiz,
});
