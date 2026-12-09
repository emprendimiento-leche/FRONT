import type { AjusteCreate, EstadoLote, MermaCreate } from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export const fetchStock = () => unwrap(client.api.v1.inventario.stock.$get({ query: {} }));

export type LoteFiltros = { estado?: EstadoLote; productoId?: number };

export const fetchLotes = (f: LoteFiltros) =>
  unwrap(
    client.api.v1.inventario.lotes.$get({
      query: {
        ...(f.estado ? { estado: f.estado } : {}),
        ...(f.productoId ? { productoId: String(f.productoId) } : {}),
      },
    }),
  );

export const fetchKardex = (productoId: number, cursor?: number) =>
  unwrap(
    client.api.v1.productos[':id'].kardex.$get({
      param: { id: String(productoId) },
      query: { limit: '30', ...(cursor ? { cursor: String(cursor) } : {}) },
    }),
  );

export const registrarMerma = (json: MermaCreate) =>
  unwrap(client.api.v1.inventario.mermas.$post({ json }));

export const registrarAjuste = (json: AjusteCreate) =>
  unwrap(client.api.v1.inventario.ajustes.$post({ json }));

export type FilaStock = Awaited<ReturnType<typeof fetchStock>>[number];
export type Lote = Awaited<ReturnType<typeof fetchLotes>>[number];
export type MovimientoKardex = Awaited<ReturnType<typeof fetchKardex>>['items'][number];
