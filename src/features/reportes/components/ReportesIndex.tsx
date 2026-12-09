import { Navigate } from '@tanstack/react-router';
import { useMe } from '@/features/auth/hooks/useMe';
import { pestanasPorRol } from '../lib/pestanas';

/** /reportes lleva a la primera pestaña que el rol puede ver. */
export function ReportesIndex() {
  const { data: me } = useMe();
  const primera = me ? pestanasPorRol(me.rol)[0] : undefined;
  return primera ? <Navigate to={primera.to} search={(prev) => prev} replace /> : null;
}
