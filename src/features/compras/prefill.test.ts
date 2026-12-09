import { describe, expect, it } from 'vitest';
import { codificarPedir, leerPedir } from './prefill';

describe('pre-llenado de compra', () => {
  it('codifica solo los faltantes positivos', () => {
    expect(
      codificarPedir([
        { productoId: 3, cantidad: 1500 },
        { productoId: 4, cantidad: 0 },
        { productoId: 7, cantidad: 10000 },
      ]),
    ).toBe('3:1.5,7:10');
    expect(codificarPedir([{ productoId: 1, cantidad: -5 }])).toBeUndefined();
  });

  it('lee ida y vuelta e ignora basura', () => {
    expect(leerPedir('3:1.5,7:10')).toEqual([
      { productoId: 3, cantidad: '1.5' },
      { productoId: 7, cantidad: '10' },
    ]);
    expect(leerPedir('x:1,2:abc,0:3,5')).toEqual([]);
    expect(leerPedir(undefined)).toEqual([]);
  });
});
