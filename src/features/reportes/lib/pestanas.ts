import type { Rol } from '@leche/back/contract';

export const PESTANAS = [
  { to: '/reportes/resumen', label: 'Resumen', roles: ['admin', 'ventas'] },
  { to: '/reportes/ventas', label: 'Ventas', roles: ['admin', 'ventas'] },
  { to: '/reportes/productos', label: 'Productos', roles: ['admin', 'ventas'] },
  { to: '/reportes/caja', label: 'Caja', roles: ['admin', 'ventas'] },
  { to: '/reportes/pedidos', label: 'Pedidos', roles: ['admin', 'ventas'] },
  { to: '/reportes/inventario', label: 'Inventario', roles: ['admin', 'bodega'] },
] as const satisfies readonly { to: string; label: string; roles: readonly Rol[] }[];

export type PestanaReporte = (typeof PESTANAS)[number];

/** Pestañas de Reportes que ve cada rol (el backend igual valida cada endpoint). */
export const pestanasPorRol = (rol: Rol): PestanaReporte[] =>
  PESTANAS.filter((p) => (p.roles as readonly Rol[]).includes(rol));

/**
 * Si el rol no puede ver la pestaña de `pathname`, devuelve la primera que sí puede
 * (en vez de mostrar el 403 de la API). `null` si no hay que redirigir.
 */
export function destinoPestanaPermitida(rol: Rol, pathname: string): PestanaReporte['to'] | null {
  const actual = PESTANAS.find((p) => pathname === p.to || pathname.startsWith(`${p.to}/`));
  if (!actual || (actual.roles as readonly Rol[]).includes(rol)) return null;
  return pestanasPorRol(rol)[0]?.to ?? null;
}
