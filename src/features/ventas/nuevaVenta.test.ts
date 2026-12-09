import { describe, expect, it } from 'vitest';
import { lineaPagoVacia } from '@/features/pagos/lineaPago';
import {
  armarSolicitud,
  avisoAdelanto,
  entregaInicialDe,
  estadoStock,
  evaluarAdelanto,
  evaluarCobro,
  faltaParaModo,
  modoDe,
  montosMostrados,
  pasoDe,
  sumarCantidad,
} from './nuevaVenta';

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

describe('armarSolicitud', () => {
  const base = {
    clienteId: 3 as number | null,
    items: [{ productoId: 1, cantidad: 2000 }],
    descuento: 0,
    notas: '',
    pagos: [{ metodo: 'efectivo' as const, monto: 900 }],
    fechaCompromiso: '',
    direccion: null,
    costoEnvio: 0,
  };

  it('"ahora" va a mostrador, con pagos y sin cliente si no hay', () => {
    const s = armarSolicitud({ ...base, modo: 'ahora', clienteId: null });
    expect(s?.endpoint).toBe('mostrador');
    expect(s?.json).toEqual({ items: base.items, pagos: base.pagos });
  });

  it('"retiro" va a pedidos como retiro, sin pagos ni envío', () => {
    const s = armarSolicitud({
      ...base,
      modo: 'retiro',
      fechaCompromiso: '2030-01-01',
      costoEnvio: 300,
    });
    expect(s).toEqual({
      endpoint: 'pedido',
      json: {
        tipoEntrega: 'retiro',
        clienteId: 3,
        items: base.items,
        fechaCompromiso: '2030-01-01',
      },
    });
  });

  it('"delivery" lleva dirección y costo de envío', () => {
    const s = armarSolicitud({
      ...base,
      modo: 'delivery',
      direccion: { tipo: 'otra', texto: ' Av. Lima 1 ', guardar: true },
      costoEnvio: 300,
    });
    expect(s?.json).toMatchObject({
      tipoEntrega: 'despacho',
      costoEnvio: 300,
      direccionTexto: 'Av. Lima 1',
      guardarDireccion: true,
    });
  });

  it('retiro y delivery sin cliente (o delivery sin dirección) no generan solicitud', () => {
    expect(armarSolicitud({ ...base, modo: 'retiro', clienteId: null })).toBeNull();
    expect(armarSolicitud({ ...base, modo: 'delivery' })).toBeNull();
  });
});

describe('faltaParaModo', () => {
  const args = { hayCliente: true, direccion: null, fechaCompromiso: '', hoy: '2030-01-10' };
  it('"ahora" nunca exige nada propio', () => {
    expect(faltaParaModo({ ...args, modo: 'ahora', hayCliente: false })).toBeNull();
  });
  it('retiro y delivery exigen cliente; delivery, dirección', () => {
    expect(faltaParaModo({ ...args, modo: 'retiro', hayCliente: false })).toMatch(/cliente/);
    expect(faltaParaModo({ ...args, modo: 'retiro' })).toBeNull();
    expect(faltaParaModo({ ...args, modo: 'delivery' })).toMatch(/dirección/);
    expect(
      faltaParaModo({ ...args, modo: 'delivery', direccion: { tipo: 'guardada', id: 1 } }),
    ).toBeNull();
  });
  it('rechaza una fecha anterior a hoy', () => {
    expect(faltaParaModo({ ...args, modo: 'retiro', fechaCompromiso: '2030-01-09' })).toMatch(
      /fecha/,
    );
  });
});

describe('adelanto', () => {
  const yape = { ...lineaPagoVacia('5'), metodo: 'yape' as const, referencia: ' 123456 ' };

  it('sin abrir o sin monto no hay adelanto', () => {
    expect(evaluarAdelanto({ abierto: false, values: yape, total: 1000 })).toEqual({
      pago: null,
      error: null,
    });
    expect(
      evaluarAdelanto({ abierto: true, values: lineaPagoVacia(' '), total: 1000 }).pago,
    ).toBeNull();
  });

  it('arma el pago en céntimos con la referencia limpia', () => {
    expect(evaluarAdelanto({ abierto: true, values: yape, total: 1000 }).pago).toEqual({
      tipo: 'pago',
      metodo: 'yape',
      monto: 500,
      referencia: '123456',
    });
  });

  it('acepta igualar el total y rechaza superarlo o un monto inválido', () => {
    expect(evaluarAdelanto({ abierto: true, values: yape, total: 500 }).error).toBeNull();
    expect(evaluarAdelanto({ abierto: true, values: yape, total: 499 }).error).toMatch(/superar/);
    expect(
      evaluarAdelanto({ abierto: true, values: lineaPagoVacia('abc'), total: 500 }).error,
    ).toMatch(/válido/);
  });

  it('avisa solo si había adelanto y no se registró', () => {
    const pago = { tipo: 'pago' as const, metodo: 'yape' as const, monto: 500 };
    expect(avisoAdelanto(pago, false)).toMatch(/regístralo desde el detalle/);
    expect(avisoAdelanto(pago, true)).toBeNull();
    expect(avisoAdelanto(null, false)).toBeNull();
  });
});

describe('modoDe / entregaInicialDe', () => {
  it('deriva el modo de la entrega y el interruptor', () => {
    expect(modoDe('recojo', true)).toBe('ahora');
    expect(modoDe('recojo', false)).toBe('retiro');
    expect(modoDe('delivery', true)).toBe('delivery');
    expect(modoDe('delivery', false)).toBe('delivery');
  });
  it('acepta los valores nuevos y los antiguos de ?entrega=', () => {
    expect(entregaInicialDe(undefined)).toEqual({ entrega: 'recojo', seLoLlevaAhora: true });
    expect(entregaInicialDe('recojo')).toEqual({ entrega: 'recojo', seLoLlevaAhora: true });
    expect(entregaInicialDe('ahora')).toEqual({ entrega: 'recojo', seLoLlevaAhora: true });
    expect(entregaInicialDe('retiro')).toEqual({ entrega: 'recojo', seLoLlevaAhora: false });
    expect(entregaInicialDe('delivery').entrega).toBe('delivery');
  });
});

describe('estadoStock', () => {
  it('"ahora" bloquea lo agotado', () => {
    expect(estadoStock(0, 'litro', true)).toEqual({ texto: 'Sin stock', deshabilitado: true });
    expect(estadoStock(2500, 'litro', true).deshabilitado).toBe(false);
    expect(estadoStock(2500, 'litro', true).texto).toMatch(/^Disponible: /);
  });

  it('en recojo posterior y delivery nunca bloquea: se pedirá', () => {
    expect(estadoStock(0, 'litro', false)).toEqual({
      texto: 'Sin stock · se pedirá',
      deshabilitado: false,
    });
    expect(estadoStock(3000, 'unidad', false)).toEqual({
      texto: 'Stock: 3 u',
      deshabilitado: false,
    });
    expect(estadoStock(null, 'unidad', false).deshabilitado).toBe(false);
  });
});
