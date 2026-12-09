import { describe, expect, it } from 'vitest';
import { ApiError } from './client';
import { accionPorError, decidirAcceso, rutaInterna } from './session';

const sinSesion = () => Promise.reject(new ApiError('UNAUTHORIZED', 'Inicia sesión', 401));
const conSesion = (debeCambiarPassword: boolean) => () => Promise.resolve({ debeCambiarPassword });

describe('decidirAcceso', () => {
  it('sin sesión (401) manda a /login con la ruta pedida', async () => {
    await expect(
      decidirAcceso('/ventas/pedidos', '/ventas/pedidos?x=1', sinSesion),
    ).resolves.toEqual({ tipo: 'login', redirect: '/ventas/pedidos?x=1' });
  });

  it('con debeCambiarPassword manda a /cambiar-password salvo que ya esté allí', async () => {
    await expect(decidirAcceso('/', '/', conSesion(true))).resolves.toEqual({
      tipo: 'cambiar-password',
    });
    await expect(
      decidirAcceso('/cambiar-password', '/cambiar-password', conSesion(true)),
    ).resolves.toBeNull();
  });

  it('con sesión normal deja pasar; /login redirige a inicio', async () => {
    await expect(decidirAcceso('/ventas', '/ventas', conSesion(false))).resolves.toBeNull();
    await expect(decidirAcceso('/login', '/login', conSesion(false))).resolves.toEqual({
      tipo: 'inicio',
    });
  });

  it('/login sin sesión se muestra; el seguimiento público ni consulta la sesión', async () => {
    await expect(decidirAcceso('/login', '/login', sinSesion)).resolves.toBeNull();
    await expect(
      decidirAcceso('/seguimiento/abc', '/seguimiento/abc', () => {
        throw new Error('no debe llamarse');
      }),
    ).resolves.toBeNull();
  });

  it('propaga los errores que no son de sesión', async () => {
    const caido = () => Promise.reject(new ApiError('INTERNAL', 'x', 500));
    await expect(decidirAcceso('/', '/', caido)).rejects.toBeInstanceOf(ApiError);
  });
});

describe('accionPorError', () => {
  it('401 UNAUTHORIZED -> login; INVALID_CREDENTIALS no', () => {
    expect(accionPorError(new ApiError('UNAUTHORIZED', 'x', 401))).toBe('login');
    expect(accionPorError(new ApiError('INVALID_CREDENTIALS', 'x', 401))).toBeNull();
  });
  it('403 PASSWORD_CHANGE_REQUIRED -> cambiar-password; otro 403 no', () => {
    expect(accionPorError(new ApiError('PASSWORD_CHANGE_REQUIRED', 'x', 403))).toBe(
      'cambiar-password',
    );
    expect(accionPorError(new ApiError('FORBIDDEN', 'x', 403))).toBeNull();
  });
});

describe('rutaInterna', () => {
  it('solo acepta rutas internas', () => {
    expect(rutaInterna('/ventas?a=1')).toBe('/ventas?a=1');
    expect(rutaInterna('//evil.com')).toBeUndefined();
    expect(rutaInterna('https://evil.com')).toBeUndefined();
    expect(rutaInterna('/login')).toBeUndefined();
    expect(rutaInterna(undefined)).toBeUndefined();
  });
});
