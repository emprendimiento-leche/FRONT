import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  antiguedad,
  etiquetaCompromiso,
  formatFecha,
  formatFechaNegocio,
  textoVencimiento,
} from './dates';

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

describe('antiguedad', () => {
  it('resume la antigüedad en min, h o d', () => {
    const ahora = Date.parse('2026-12-08T12:00:00Z');
    expect(antiguedad('2026-12-08T11:55:00Z', ahora)).toBe('hace 5 min');
    expect(antiguedad('2026-12-08T09:00:00Z', ahora)).toBe('hace 3 h');
    expect(antiguedad('2026-12-06T12:00:00Z', ahora)).toBe('hace 2 d');
  });
});

describe('formatFecha', () => {
  it('usa dd/mm/aaaa hh:mm de 24 h en America/Lima', () => {
    expect(formatFecha('2026-12-08T20:05:00Z')).toBe('08/12/2026 15:05');
    // 02:00 UTC es la noche anterior en Lima (UTC-5).
    expect(formatFecha('2026-12-09T02:30:00Z')).toBe('08/12/2026 21:30');
  });
});

describe('etiquetaCompromiso', () => {
  // 2026-12-09 03:00 UTC = 08/12 22:00 en Lima.
  const ahora = Date.parse('2026-12-09T03:00:00Z');
  it('compara contra el día de Lima, no el de UTC', () => {
    expect(etiquetaCompromiso('2026-12-08', ahora)).toBe('Para hoy');
    expect(etiquetaCompromiso('2026-12-09', ahora)).toBe('Para mañana');
    expect(etiquetaCompromiso('2026-12-12', ahora)).toBe('Para el 12/12');
  });
});
