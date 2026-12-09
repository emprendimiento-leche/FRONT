import type {
  CambioEstadoInput,
  EstadoPago,
  EstadoPedido,
  PedidoCreate,
  TipoEntrega,
  Unidad,
} from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export type PedidoFiltros = {
  estados?: EstadoPedido[];
  estadoPago?: EstadoPago[];
  tipo?: TipoEntrega;
  desde?: string;
  hasta?: string;
  q?: string;
};

// La API tipa `estado` y `unidad` como string; aquí se acotan a los tipos del contrato.
const tarjeta = <T extends { estado: string }>(t: T) => ({
  ...t,
  estado: t.estado as EstadoPedido,
});

export const fetchPedidos = (f: PedidoFiltros, cursor?: number) =>
  unwrap(
    client.api.v1.pedidos.$get({
      query: {
        limit: '20',
        ...(f.estados?.length ? { estado: f.estados.join(',') } : {}),
        ...(f.estadoPago?.length ? { estadoPago: f.estadoPago.join(',') } : {}),
        ...(f.tipo ? { tipo: f.tipo } : {}),
        ...(f.desde ? { desde: f.desde } : {}),
        ...(f.hasta ? { hasta: f.hasta } : {}),
        ...(f.q ? { q: f.q } : {}),
        ...(cursor ? { cursor: String(cursor) } : {}),
      },
    }),
  ).then((r) => ({ ...r, items: r.items.map(tarjeta) }));

export const fetchTablero = () =>
  unwrap(client.api.v1.pedidos.tablero.$get()).then((r) => r.map(tarjeta));

export const fetchPedido = (id: number) =>
  unwrap(client.api.v1.pedidos[':id'].$get({ param: { id: String(id) } })).then((p) => ({
    ...p,
    items: p.items.map((i) => ({ ...i, unidad: i.unidad as Unidad })),
  }));

export const crearPedido = (json: PedidoCreate) => unwrap(client.api.v1.pedidos.$post({ json }));

export const actualizarPedido = (id: number, json: PedidoCreate) =>
  unwrap(client.api.v1.pedidos[':id'].$patch({ param: { id: String(id) }, json }));

export const cambiarEstadoPedido = (id: number, json: CambioEstadoInput) =>
  unwrap(client.api.v1.pedidos[':id'].estado.$post({ param: { id: String(id) }, json }));

export type PedidoTarjeta = Awaited<ReturnType<typeof fetchTablero>>[number];
export type PedidoDetalle = Awaited<ReturnType<typeof fetchPedido>>;
