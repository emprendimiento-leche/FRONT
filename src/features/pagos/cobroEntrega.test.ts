import { describe, expect, it } from 'vitest';
import { avisoCobroFallido, decidirCobroEntrega, saldoAlEntregar } from './cobroEntrega';
import { lineaPagoVacia } from './lineaPago';

const linea = (monto: string, extra: object = {}) => ({ ...lineaPagoVacia(monto), ...extra });

describe('saldoAlEntregar', () => {
  it('resta lo pagado del total', () => {
    expect(saldoAlEntregar({ total: 5000, totalPagado: 2000 })).toBe(3000);
    expect(saldoAlEntregar({ total: 5000 })).toBe(5000);
    expect(saldoAlEntregar({})).toBe(0);
  });
});

describe('decidirCobroEntrega', () => {
  it('con el cobro apagado o sin saldo no hay pago', () => {
    expect(decidirCobroEntrega({ activo: false, saldo: 3000, linea: linea('30.00') })).toEqual({
      pago: null,
      error: null,
    });
    expect(decidirCobroEntrega({ activo: true, saldo: 0, linea: linea('') }).pago).toBeNull();
  });

  it('cobra el saldo completo o un monto menor', () => {
    const r = decidirCobroEntrega({ activo: true, saldo: 3000, linea: linea('30.00') });
    expect(r.pago).toMatchObject({ tipo: 'pago', metodo: 'efectivo', monto: 3000 });
    const parcial = decidirCobroEntrega({ activo: true, saldo: 3000, linea: linea('10.50') });
    expect(parcial.pago?.monto).toBe(1050);
  });

  it('rechaza montos inválidos o mayores al saldo', () => {
    expect(decidirCobroEntrega({ activo: true, saldo: 3000, linea: linea('abc') }).error).toMatch(
      /monto válido/,
    );
    expect(decidirCobroEntrega({ activo: true, saldo: 3000, linea: linea('30.01') }).error).toMatch(
      /No puede superar el saldo/,
    );
  });

  it('Yape lleva el número de operación', () => {
    const con = decidirCobroEntrega({
      activo: true,
      saldo: 3000,
      linea: linea('30.00', { metodo: 'yape', referencia: '123456' }),
    });
    expect(con.pago).toMatchObject({ metodo: 'yape', referencia: '123456' });
  });
});

describe('avisoCobroFallido', () => {
  it('avisa solo si había cobro y no se registró', () => {
    const pago = { tipo: 'pago', metodo: 'efectivo', monto: 100 } as const;
    expect(avisoCobroFallido(pago, false)).toMatch(/Se entregó, pero el cobro no se registró/);
    expect(avisoCobroFallido(pago, true)).toBeNull();
    expect(avisoCobroFallido(null, false)).toBeNull();
  });
});
