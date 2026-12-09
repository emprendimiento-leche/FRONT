import { describe, expect, it } from 'vitest';
import { variacion } from './variacion';

describe('variacion', () => {
  it('sube y baja con signo y texto', () => {
    expect(variacion(112, 100)).toMatchObject({
      tipo: 'sube',
      pct: 12,
      texto: '+12 % vs. período anterior',
    });
    expect(variacion(75, 100)).toMatchObject({ tipo: 'baja', pct: -25 });
    expect(variacion(75, 100).texto).toBe('−25 % vs. período anterior');
  });

  it('con período anterior 0 muestra "Nuevo" y no infinito', () => {
    expect(variacion(500, 0)).toEqual({ tipo: 'nuevo', texto: 'Nuevo' });
    expect(variacion(0, 0).tipo).toBe('vacio');
  });

  it('sin cambio', () => {
    expect(variacion(100, 100).tipo).toBe('igual');
  });
});
