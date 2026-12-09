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
};
