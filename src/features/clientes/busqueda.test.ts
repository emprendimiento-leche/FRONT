import { describe, expect, it } from 'vitest';
import { normalizarBusqueda } from './busqueda';

describe('normalizarBusqueda', () => {
  it('deja en dígitos un teléfono con separadores', () => {
    expect(normalizarBusqueda('987 654-321')).toBe('987654321');
    expect(normalizarBusqueda('(987) 654 321')).toBe('987654321');
  });
  it('quita el prefijo 51 solo si quedan 9 dígitos', () => {
    expect(normalizarBusqueda('+51 987 654 321')).toBe('987654321');
    expect(normalizarBusqueda('51987654321')).toBe('987654321');
    expect(normalizarBusqueda('51 987')).toBe('51987');
  });
  it('no toca nombres ni textos mixtos', () => {
    expect(normalizarBusqueda('Ana Pérez')).toBe('Ana Pérez');
    expect(normalizarBusqueda('Av 28 de Julio')).toBe('Av 28 de Julio');
    expect(normalizarBusqueda('-')).toBe('-');
  });
});
