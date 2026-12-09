import { describe, expect, it } from 'vitest';
import { cantidadCsv, solesCsv, toCsv, unidadCsv } from './csv';

describe('toCsv', () => {
  it('empieza con BOM UTF-8, separa con ; y conserva las tildes', () => {
    const csv = toCsv(['Producto', 'Cantidad'], [['Leche entera ñ', 2]]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.slice(1)).toBe('Producto;Cantidad\r\nLeche entera ñ;2');
  });

  it('escapa ; comillas y saltos de línea', () => {
    const csv = toCsv(['a'], [['x;y'], ['di "hola"'], [null]]);
    expect(csv).toContain('"x;y"');
    expect(csv).toContain('"di ""hola"""');
    expect(csv.endsWith('\r\n')).toBe(true);
  });
});

describe('formatos', () => {
  it('montos en soles con punto decimal', () => {
    expect(solesCsv(12345)).toBe('123.45');
    expect(solesCsv(5)).toBe('0.05');
    expect(solesCsv(-250)).toBe('-2.50');
  });

  it('cantidades en su unidad', () => {
    expect(cantidadCsv(1500)).toBe('1.5');
    expect(cantidadCsv(3000)).toBe('3');
    expect(unidadCsv('litro')).toBe('L');
    expect(unidadCsv('unidad')).toBe('u');
  });
});
