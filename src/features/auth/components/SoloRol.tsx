import type { Rol } from '@leche/back/contract';
import type { ReactNode } from 'react';
import { useMe } from '../hooks/useMe';

/** Muestra su contenido solo a los roles indicados. El backend igual valida cada acción. */
export function SoloRol({
  roles,
  children,
  fallback = null,
}: {
  roles: readonly Rol[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { data } = useMe();
  if (!data || !roles.includes(data.rol)) return fallback;
  return children;
}
