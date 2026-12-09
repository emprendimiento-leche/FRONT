import type {
  ClienteCreate,
  ClienteUpdate,
  DireccionInput,
  DireccionUpdate,
} from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export type ClienteFiltros = { q?: string; activo?: boolean };

export const fetchClientes = (f: ClienteFiltros, cursor?: number, limit = 20) =>
  unwrap(
    client.api.v1.clientes.$get({
      query: {
        limit: String(limit),
        ...(f.q ? { q: f.q } : {}),
        ...(f.activo === undefined
          ? {}
          : { activo: f.activo ? ('true' as const) : ('false' as const) }),
        ...(cursor ? { cursor: String(cursor) } : {}),
      },
    }),
  );

export const fetchCliente = (id: number) =>
  unwrap(client.api.v1.clientes[':id'].$get({ param: { id: String(id) } }));

export const crearCliente = (json: ClienteCreate) => unwrap(client.api.v1.clientes.$post({ json }));

export const actualizarCliente = (id: number, json: ClienteUpdate) =>
  unwrap(client.api.v1.clientes[':id'].$patch({ param: { id: String(id) }, json }));

export const agregarDireccion = (id: number, json: DireccionInput) =>
  unwrap(client.api.v1.clientes[':id'].direcciones.$post({ param: { id: String(id) }, json }));

export const actualizarDireccion = (id: number, dirId: number, json: DireccionUpdate) =>
  unwrap(
    client.api.v1.clientes[':id'].direcciones[':dirId'].$patch({
      param: { id: String(id), dirId: String(dirId) },
      json,
    }),
  );

export type ClienteResumen = Awaited<ReturnType<typeof fetchClientes>>['items'][number];
export type ClienteDetalle = Awaited<ReturnType<typeof fetchCliente>>;
export type Direccion = ClienteDetalle['direcciones'][number];
