import type {
  ConfiguracionUpdate,
  ENTIDADES_AUDITORIA,
  RestablecerPassword,
  Rol,
  UsuarioCreate,
  UsuarioUpdate,
} from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export type EntidadAuditoria = (typeof ENTIDADES_AUDITORIA)[number];

export const fetchUsuarios = () =>
  unwrap(client.api.v1.usuarios.$get()).then((l) => l.map((u) => ({ ...u, rol: u.rol as Rol })));

export const crearUsuario = (json: UsuarioCreate) => unwrap(client.api.v1.usuarios.$post({ json }));

export const actualizarUsuario = (id: number, json: UsuarioUpdate) =>
  unwrap(client.api.v1.usuarios[':id'].$patch({ param: { id: String(id) }, json }));

export const restablecerPassword = (id: number, json: RestablecerPassword) =>
  unwrap(
    client.api.v1.usuarios[':id']['restablecer-password'].$post({
      param: { id: String(id) },
      json,
    }),
  );

export const guardarConfiguracion = (json: ConfiguracionUpdate) =>
  unwrap(client.api.v1.configuracion.$put({ json }));

export const fetchAuditoria = (entidad: EntidadAuditoria | undefined, cursor?: number) =>
  unwrap(
    client.api.v1.auditoria.$get({
      query: {
        limit: '20',
        ...(entidad ? { entidad } : {}),
        ...(cursor ? { cursor: String(cursor) } : {}),
      },
    }),
  );

export type Usuario = Awaited<ReturnType<typeof fetchUsuarios>>[number];
export type FilaAuditoria = Awaited<ReturnType<typeof fetchAuditoria>>['items'][number];
