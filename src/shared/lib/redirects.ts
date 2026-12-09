/** Rutas antiguas -> nuevas (para no romper marcadores). */
export const REDIRECCIONES_LEGADAS = {
  '/productos': '/catalogo/productos',
  '/categorias': '/catalogo/categorias',
  '/proveedores': '/catalogo/proveedores',
} as const;

/** Destino de `/inventario?tab=...&producto=...`. */
export function destinoInventarioLegado(search: {
  tab: 'stock' | 'lotes' | 'kardex';
  producto?: number | undefined;
}) {
  if (search.tab === 'kardex') {
    return {
      to: '/inventario/kardex' as const,
      search: search.producto === undefined ? {} : { producto: search.producto },
    };
  }
  return { to: `/inventario/${search.tab}` as '/inventario/stock' | '/inventario/lotes' };
}
