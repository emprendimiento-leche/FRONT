import { describe, expect, it } from 'vitest';
import { destinoPestanaPermitida, pestanasPorRol } from './pestanas';

const etiquetas = (rol: 'admin' | 'ventas' | 'bodega') => pestanasPorRol(rol).map((p) => p.label);

describe('pestanasPorRol', () => {
  it('admin ve todo', () => {
    expect(etiquetas('admin')).toEqual([
      'Resumen',
      'Ventas',
      'Productos',
      'Caja',
      'Pedidos',
      'Inventario',
    ]);
  });
  it('ventas no ve Inventario', () => {
    expect(etiquetas('ventas')).toEqual(['Resumen', 'Ventas', 'Productos', 'Caja', 'Pedidos']);
  });
  it('bodega solo ve Inventario, que es su primera pestaña', () => {
    expect(etiquetas('bodega')).toEqual(['Inventario']);
    expect(pestanasPorRol('bodega')[0]?.to).toBe('/reportes/inventario');
  });
});

describe('destinoPestanaPermitida', () => {
  it('bodega en Resumen va a Inventario', () => {
    expect(destinoPestanaPermitida('bodega', '/reportes/resumen')).toBe('/reportes/inventario');
  });
  it('ventas en Inventario va a Resumen', () => {
    expect(destinoPestanaPermitida('ventas', '/reportes/inventario')).toBe('/reportes/resumen');
  });
  it('no redirige si la pestaña es permitida o no es una pestaña', () => {
    expect(destinoPestanaPermitida('bodega', '/reportes/inventario')).toBeNull();
    expect(destinoPestanaPermitida('admin', '/reportes/caja')).toBeNull();
    expect(destinoPestanaPermitida('bodega', '/reportes')).toBeNull();
  });
});
