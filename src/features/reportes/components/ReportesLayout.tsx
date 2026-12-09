import { Navigate, useRouterState } from '@tanstack/react-router';
import { useMe } from '@/features/auth/hooks/useMe';
import { ModuleLayout } from '@/shared/components/ModuleNav';
import { Skeleton } from '@/shared/ui/skeleton';
import { destinoPestanaPermitida, pestanasPorRol } from '../lib/pestanas';

/** Layout del módulo: las pestañas dependen del rol y conservan el período (search params). */
export function ReportesLayout() {
  const { data: me } = useMe();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (!me) return <Skeleton className="h-24 w-full" aria-label="Cargando" />;
  const destino = destinoPestanaPermitida(me.rol, pathname);
  if (destino) return <Navigate to={destino} search={(prev) => prev} replace />;
  return (
    <ModuleLayout
      title="Reportes"
      description="Ventas, caja, productos, pedidos e inventario."
      items={pestanasPorRol(me.rol).map(({ to, label }) => ({
        to,
        label,
        search: (prev: object) => prev,
      }))}
    />
  );
}
