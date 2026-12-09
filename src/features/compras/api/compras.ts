import type { CompraAnular, CompraCreate } from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export type CompraFiltros = { proveedorId?: number; estado?: 'registrada' | 'anulada' };

export const fetchCompras = (f: CompraFiltros, cursor?: number) =>
  unwrap(
    client.api.v1.compras.$get({
      query: {
        limit: '20',
        ...(f.proveedorId ? { proveedorId: String(f.proveedorId) } : {}),
        ...(f.estado ? { estado: f.estado } : {}),
        ...(cursor ? { cursor: String(cursor) } : {}),
      },
    }),
  );

export const fetchCompra = (id: number) =>
  unwrap(client.api.v1.compras[':id'].$get({ param: { id: String(id) } }));

export const crearCompra = (json: CompraCreate) => unwrap(client.api.v1.compras.$post({ json }));

export const anularCompra = (id: number, json: CompraAnular) =>
  unwrap(client.api.v1.compras[':id'].anular.$post({ param: { id: String(id) }, json }));

export type CompraResumen = Awaited<ReturnType<typeof fetchCompras>>['items'][number];
export type CompraDetalle = Awaited<ReturnType<typeof fetchCompra>>;

export const fetchPorPedir = (hasta?: string) =>
  unwrap(client.api.v1.inventario['por-pedir'].$get({ query: hasta ? { hasta } : {} }));

export type PorPedirItem = Awaited<ReturnType<typeof fetchPorPedir>>[number];
