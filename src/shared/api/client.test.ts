import { describe, expect, it } from 'vitest';
import { ApiError, errorMessage, unwrap } from './client';

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('unwrap', () => {
  it('devuelve el JSON cuando la respuesta es ok', async () => {
    await expect(unwrap(json({ id: 1 }, 200))).resolves.toEqual({ id: 1 });
  });

  it('lanza ApiError con code, message, status y details', async () => {
    const res = json(
      { error: { code: 'VALIDATION_ERROR', message: 'Datos inválidos', details: [1] } },
      400,
    );
    const err = await unwrap(res).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({
      code: 'VALIDATION_ERROR',
      message: 'Datos inválidos',
      status: 400,
      details: [1],
    });
  });

  it('tolera cuerpos que no son JSON', async () => {
    const err = await unwrap(new Response('boom', { status: 502 })).catch((e: unknown) => e);
    expect(err).toMatchObject({ code: 'UNKNOWN', status: 502 });
  });
});

describe('errorMessage', () => {
  it('traduce 403', () => {
    expect(errorMessage(new ApiError('FORBIDDEN', 'x', 403))).toBe(
      'No tienes permiso para esta acción',
    );
  });
  it('usa el mensaje de la API en otros casos', () => {
    expect(errorMessage(new ApiError('CONFLICT', 'SKU duplicado', 409))).toBe('SKU duplicado');
    expect(errorMessage(new Error('x'))).toBe('No se pudo completar la operación');
  });
});
