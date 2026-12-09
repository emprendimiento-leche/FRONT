import type { PrecioUpdate, ProductoCreate, ProductoUpdate } from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export type ProductoFiltros = { q?: string; categoriaId?: number; activo?: boolean };

export const fetchProductos = (f: ProductoFiltros, cursor?: number) =>
  unwrap(
    client.api.v1.productos.$get({
      query: {
        limit: '20',
        ...(f.q ? { q: f.q } : {}),
        ...(f.categoriaId ? { categoriaId: String(f.categoriaId) } : {}),
        ...(f.activo === undefined
          ? {}
          : { activo: f.activo ? ('true' as const) : ('false' as const) }),
        ...(cursor ? { cursor: String(cursor) } : {}),
      },
    }),
  );

/** Hasta 100 productos para selectores: solo activos, o todos (p. ej. kardex de un inactivo). */
export const fetchProductosSelector = (soloActivos: boolean) =>
  unwrap(
    client.api.v1.productos.$get({
      query: { limit: '100', ...(soloActivos ? { activo: 'true' as const } : {}) },
    }),
  ).then((r) => r.items);

export const crearProducto = (json: ProductoCreate) =>
  unwrap(client.api.v1.productos.$post({ json }));

export const actualizarProducto = (id: number, json: ProductoUpdate) =>
  unwrap(client.api.v1.productos[':id'].$patch({ param: { id: String(id) }, json }));

export const cambiarPrecio = (id: number, json: PrecioUpdate) =>
  unwrap(client.api.v1.productos[':id'].precio.$put({ param: { id: String(id) }, json }));

export const fetchPrecios = (id: number) =>
  unwrap(client.api.v1.productos[':id'].precios.$get({ param: { id: String(id) } }));

export type Producto = Awaited<ReturnType<typeof fetchProductos>>['items'][number];
export type PrecioHistorial = Awaited<ReturnType<typeof fetchPrecios>>[number];
