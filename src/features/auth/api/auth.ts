import type { CambiarPasswordInput, LoginInput } from '@leche/back/contract';
import { ApiError, client, unwrap } from '@/shared/api/client';

export const fetchMe = () => unwrap(client.api.v1.me.$get());
export const fetchConfig = () => unwrap(client.api.v1.configuracion.$get());

export const login = (json: LoginInput) => unwrap(client.api.v1.auth.login.$post({ json }));

/** Solo existe en desarrollo (en producción BACK responde 404). */
export const devLogin = (email: string) =>
  unwrap(client.api.v1.auth['dev-login'].$post({ json: { email } }));

export const cambiarPassword = (json: CambiarPasswordInput) =>
  unwrap(client.api.v1.auth['cambiar-password'].$post({ json }));

/** BACK responde 204 sin cuerpo, por eso no pasa por `unwrap`. */
export async function logout(): Promise<void> {
  const res = await client.api.v1.auth.logout.$post();
  if (!res.ok) throw new ApiError('UNKNOWN', 'No se pudo cerrar la sesión', res.status);
}
