import { describe, expect, it } from 'vitest';
import {
  armarDatosSemanales,
  lineasTooltip,
  rangoGrafico,
  type SerieProductosApi,
} from './serieProductos';

const api: SerieProductosApi = {
  productos: [
    { productoId: 7, nombre: 'Queso fresco', unidad: 'unidad' },
    { productoId: 2, nombre: 'Leche fresca', unidad: 'litro' },
  ],
  serie: [
    {
      periodo: 'a',
      desde: '2026-12-02',
      hasta: '2026-12-08',
      cantidades: { '2': 42500, '7': 3000 },
    },
    { periodo: 'b', desde: '2026-12-09', hasta: '2026-12-15', cantidades: { '2': 0, '7': 0 } },
  ],
};

describe('armarDatosSemanales', () => {
  const d = armarDatosSemanales(api);

  it('convierte milésimas a la unidad del producto', () => {
    expect(d.filas[0]?.p2).toBe(42.5);
    expect(d.filas[0]?.p7).toBe(3);
    expect(d.filas[1]?.p2).toBe(0);
  });
  it('la leyenda lleva la unidad y el color sigue el orden de productoId', () => {
    expect(d.productos.map((p) => p.leyenda)).toEqual(['Leche fresca (L)', 'Queso fresco (u)']);
    expect(d.productos.map((p) => p.color)).toEqual(['var(--viz-1)', 'var(--viz-2)']);
  });
  it('etiquetas de semana', () => {
    expect(d.filas[0]?.etiqueta).toBe('2 dic');
    expect(d.filas[0]?.largo).toBe('Sem. del 2 dic');
  });
  it('detecta cuando no hay ventas', () => {
    expect(d.vacio).toBe(false);
    expect(armarDatosSemanales({ ...api, serie: [api.serie[1] as never] }).vacio).toBe(true);
  });
  it('el tooltip lista cada producto con unidad y sin Total', () => {
    const fila = d.filas[0];
    if (!fila) throw new Error('sin fila');
    const textos = lineasTooltip(fila, d.capas).map((l) => l.texto);
    expect(textos).toEqual(['Leche fresca: 42.5 L', 'Queso fresco: 3 u']);
    expect(textos.join(' ')).not.toMatch(/total/i);
  });
});

describe('rangoGrafico', () => {
  it('menos de 2 semanas amplía a las últimas 8', () => {
    expect(rangoGrafico({ desde: '2026-12-01', hasta: '2026-12-09' })).toEqual({
      desde: '2026-10-15',
      hasta: '2026-12-09',
      ultimas8: true,
    });
  });
  it('2 semanas o más usa el período', () => {
    expect(rangoGrafico({ desde: '2026-11-26', hasta: '2026-12-09' })).toEqual({
      desde: '2026-11-26',
      hasta: '2026-12-09',
      ultimas8: false,
    });
  });
});
