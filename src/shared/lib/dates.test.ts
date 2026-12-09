import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatFechaNegocio, textoVencimiento } from './dates';

afterEach(() => vi.unstubAllEnvs());

describe('formatFechaNegocio', () => {
  it('no corre la fecha un día en America/Lima', () => {
    vi.stubEnv('TZ', 'America/Lima');
    expect(formatFechaNegocio('2026-03-01')).toBe('01/03/2026');
    expect(formatFechaNegocio('2026-01-01')).toBe('01/01/2026');
  });
});

describe('textoVencimiento', () => {
  it('describe días restantes y vencidos', () => {
    expect(textoVencimiento(0)).toBe('vence hoy');
    expect(textoVencimiento(1)).toBe('en 1 día');
    expect(textoVencimiento(3)).toBe('en 3 días');
    expect(textoVencimiento(-2)).toBe('vencido hace 2 días');
  });
});
