import type { AppType } from '@leche/back';
import { hc } from 'hono/client';

export const DEV_USER_KEY = 'leche.devUser';

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Email elegido en el selector "Ver como" (solo existe en desarrollo). */
export function getDevUser(): string | null {
  return import.meta.env.DEV ? localStorage.getItem(DEV_USER_KEY) : null;
}

const apiFetch: typeof fetch = (input, init) => {
  const devUser = getDevUser();
  if (!devUser) return fetch(input, init);
  const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : {}));
  headers.set('X-Dev-User', devUser);
  return fetch(input, { ...init, headers });
};

export const client = hc<AppType>('/', { fetch: apiFetch });

type ErrorBody = { error: { code: string; message: string; details?: unknown } };

type Unwrapped<T> = Exclude<T, ErrorBody>;

/** Devuelve el JSON si la respuesta es ok; si no, lanza ApiError con el cuerpo de error de la API. */
export async function unwrap<R extends { ok: boolean; status: number; json(): Promise<unknown> }>(
  pending: R | Promise<R>,
): Promise<Unwrapped<Awaited<ReturnType<R['json']>>>> {
  const res = await pending;
  if (res.ok) return (await res.json()) as Unwrapped<Awaited<ReturnType<R['json']>>>;
  let body: Partial<ErrorBody> | null = null;
  try {
    body = (await res.json()) as Partial<ErrorBody>;
  } catch {
    body = null;
  }
  const e = body?.error;
  throw new ApiError(
    e?.code ?? 'UNKNOWN',
    e?.message ?? 'Error inesperado',
    res.status,
    e?.details,
  );
}

/** Mensaje en español para mostrar al usuario. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 403) return 'No tienes permiso para esta acción';
    if (err.status === 401) return 'Tu sesión no es válida';
    if (err.code === 'NOT_FOUND') return 'No se encontró el registro';
    return err.message;
  }
  return 'No se pudo completar la operación';
}
