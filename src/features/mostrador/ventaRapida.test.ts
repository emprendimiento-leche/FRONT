import { describe, expect, it } from 'vitest';
import { lineaPagoVacia } from '@/features/pagos/lineaPago';
import { evaluarCobro, montosMostrados, pasoDe, sumarCantidad } from './ventaRapida';

describe('stepper', () => {
  it('la leche avanza de 0.5 L y las unidades de 1', () => {
    expect(pasoDe('litro')).toBe(500);
    expect(pasoDe('unidad')).toBe(1000);
    expect(sumarCantidad('1', 'litro', 500)).toBe('1.5');
    expect(sumarCantidad('1.5', 'litro', 500)).toBe('2');
    expect(sumarCantidad('2', 'unidad', 1000)).toBe('3');
  });

  it('al llegar a 0 devuelve null (se quita la línea)', () => {
    expect(sumarCantidad('0.5', 'litro', -500)).toBeNull();
    expect(sumarCantidad('1', 'unidad', -1000)).toBeNull();
  });
});

describe('cobro', () => {
  const linea = (monto: string) => ({ ...lineaPagoVacia(), monto });

  it('el segundo pago propone lo que falta', () => {
    const v = (monto: string, manual: boolean) => ({ values: linea(monto), manual });
    expect(montosMostrados(1000, [v('4.00', true), v('', false)])).toEqual(['4.00', '6.00']);
  });

  it('sin fiado exige pagar el total exacto', () => {
    const base = { total: 1000, fiado: false, conCliente: false };
    expect(evaluarCobro({ ...base, lineas: [linea('10.00')] }).ok).toBe(true);
    expect(evaluarCobro({ ...base, lineas: [linea('4.00')] }).ok).toBe(false);
    expect(evaluarCobro({ ...base, lineas: [linea('12.00')] }).ok).toBe(false);
  });

  it('con fiado permite pagar menos o nada', () => {
    const r = evaluarCobro({ total: 1000, fiado: true, conCliente: true, lineas: [linea('4.00')] });
    expect(r.ok).toBe(true);
    expect(r.saldo).toBe(600);
    expect(
      evaluarCobro({ total: 1000, fiado: true, conCliente: true, lineas: [linea('')] }).ok,
    ).toBe(true);
  });
});
