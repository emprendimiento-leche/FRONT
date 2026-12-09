import { ApiError } from './client';

/** Pantallas sin menú de la app (la pública de seguimiento y las de acceso). */
export const esRutaPublica = (pathname: string) => pathname.startsWith('/seguimiento/');
export const esRutaSinShell = (pathname: string) =>
  esRutaPublica(pathname) || pathname === '/login' || pathname === '/cambiar-password';

/** Solo se acepta volver a rutas internas (evita redirecciones abiertas). */
export function rutaInterna(valor: unknown): string | undefined {
  if (typeof valor !== 'string') return undefined;
  if (!valor.startsWith('/') || valor.startsWith('//') || valor.startsWith('/\\')) return undefined;
  if (valor === '/login' || valor.startsWith('/login?')) return undefined;
  return valor;
}

export type AccionSesion = 'login' | 'cambiar-password' | null;

/** Qué hacer ante un error de la API: sesión vencida, o cambio de contraseña obligatorio. */
export function accionPorError(err: unknown): AccionSesion {
  if (!(err instanceof ApiError)) return null;
  // INVALID_CREDENTIALS también es 401, pero no es una sesión vencida.
  if (err.status === 401 && err.code === 'UNAUTHORIZED') return 'login';
  if (err.status === 403 && err.code === 'PASSWORD_CHANGE_REQUIRED') return 'cambiar-password';
  return null;
}

type Me = { debeCambiarPassword: boolean };

export type Acceso =
  | { tipo: 'login'; redirect: string }
  | { tipo: 'cambiar-password' }
  | { tipo: 'inicio' }
  | null;

/**
 * Guardia de navegación. `obtenerMe` devuelve el usuario de la sesión (con caché) o lanza el
 * error de la API. Devuelve a dónde redirigir, o null si se puede continuar.
 */
export async function decidirAcceso(
  pathname: string,
  hrefActual: string,
  obtenerMe: () => Promise<Me>,
): Promise<Acceso> {
  if (esRutaPublica(pathname)) return null;
  let me: Me;
  try {
    me = await obtenerMe();
  } catch (err) {
    if (accionPorError(err) === 'login') {
      return pathname === '/login' ? null : { tipo: 'login', redirect: hrefActual };
    }
    // Otros errores (red, 500): /login se muestra igual; el resto de pantallas muestran su error.
    if (pathname === '/login') return null;
    throw err;
  }
  if (pathname === '/login') return { tipo: 'inicio' };
  if (me.debeCambiarPassword && pathname !== '/cambiar-password') {
    return { tipo: 'cambiar-password' };
  }
  return null;
}
