/** Query keys centralizadas. */
export const qk = {
  me: ['me'] as const,
  config: ['configuracion'] as const,
  categorias: ['categorias'] as const,
  productos: ['productos'] as const,
  productosLista: (f: { q?: string; categoriaId?: number; activo?: boolean }) =>
    ['productos', 'lista', f] as const,
  precios: (id: number) => ['productos', 'precios', id] as const,
  proveedores: ['proveedores'] as const,
  proveedoresLista: (f: { q?: string; activo?: boolean }) => ['proveedores', 'lista', f] as const,
  productosActivos: ['productos', 'activos'] as const,
  productosTodos: ['productos', 'todos'] as const,
  proveedoresActivos: ['proveedores', 'activos'] as const,
  proveedoresTodos: ['proveedores', 'todos'] as const,
  compras: ['compras'] as const,
  comprasLista: (f: { proveedorId?: number; estado?: string }) => ['compras', 'lista', f] as const,
  compra: (id: number) => ['compras', 'detalle', id] as const,
  inventario: ['inventario'] as const,
  stock: ['inventario', 'stock'] as const,
  lotes: (f: { estado?: string; productoId?: number }) => ['inventario', 'lotes', f] as const,
  kardex: (productoId: number) => ['inventario', 'kardex', productoId] as const,
};
