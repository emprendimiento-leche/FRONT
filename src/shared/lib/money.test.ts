import { describe, expect, it } from 'vitest';
import { centimosToSolesInput, esSolesValido, formatSoles, solesToCentimos } from './money';

const normal = (s: string) => s.replace(/\s/g, ' ');

describe('money', () => {
  it('formatSoles muestra S/ con 2 decimales', () => {
    expect(normal(formatSoles(450))).toBe('S/ 4.50');
    expect(normal(formatSoles(0))).toBe('S/ 0.00');
    expect(normal(formatSoles(123456))).toBe('S/ 1,234.56');
  });

  it('solesToCentimos convierte sin floats', () => {
    expect(solesToCentimos('4.5')).toBe(450);
    expect(solesToCentimos('4')).toBe(400);
    expect(solesToCentimos('4.05')).toBe(405);
    expect(solesToCentimos('0.1')).toBe(10);
    expect(solesToCentimos('19.99')).toBe(1999);
    expect(solesToCentimos(' 4,50 ')).toBe(450);
  });

  it('rechaza más de 2 decimales, negativos y basura', () => {
    for (const malo of ['4.567', '-1', '-0.50', '', 'abc', '1e3', '4.', '.5']) {
      expect(() => solesToCentimos(malo)).toThrow(RangeError);
      expect(esSolesValido(malo)).toBe(false);
    }
  });

  it('centimosToSolesInput', () => {
    expect(centimosToSolesInput(450)).toBe('4.50');
    expect(centimosToSolesInput(5)).toBe('0.05');
    expect(centimosToSolesInput(0)).toBe('0.00');
    expect(centimosToSolesInput(100000)).toBe('1000.00');
  });
});
