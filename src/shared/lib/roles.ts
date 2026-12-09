import type { Rol, Unidad } from '@leche/back/contract';

export const ROL_LABEL: Record<Rol, string> = {
  admin: 'Administrador',
  ventas: 'Ventas',
  bodega: 'Bodega',
};

export const UNIDAD_LABEL: Record<Unidad, string> = {
  unidad: 'Unidad',
  litro: 'Litro',
  kg: 'Kilogramo',
  caja: 'Caja',
};
