import type { ProveedorInput, ProveedorUpdate } from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export type ProveedorFiltros = { q?: string; activo?: boolean };

export const fetchProveedores = (f: ProveedorFiltros, cursor?: number) =>
  unwrap(
    client.api.v1.proveedores.$get({
      query: {
        limit: '20',
        ...(f.q ? { q: f.q } : {}),
        ...(f.activo === undefined
          ? {}
          : { activo: f.activo ? ('true' as const) : ('false' as const) }),
        ...(cursor ? { cursor: String(cursor) } : {}),
      },
    }),
  );

export const crearProveedor = (json: ProveedorInput) =>
  unwrap(client.api.v1.proveedores.$post({ json }));

export const actualizarProveedor = (id: number, json: ProveedorUpdate) =>
  unwrap(client.api.v1.proveedores[':id'].$patch({ param: { id: String(id) }, json }));

export type Proveedor = Awaited<ReturnType<typeof fetchProveedores>>['items'][number];
