import {
  formatCantidad,
  type PagoCreate,
  type PedidoCreate,
  parseCantidad,
  UNIDAD_INFO,
  type Unidad,
  type VentaMostradorCreate,
} from '@leche/back/contract';
import {
  aPagoInput,
  centimosDe,
  type LineaPagoValues,
  vueltoDeLinea,
} from '@/features/pagos/lineaPago';
import { cantidadATexto } from '@/shared/lib/cantidad';
import { centimosToSolesInput, formatSoles } from '@/shared/lib/money';

export type LineaVenta = { productoId: number; cantidad: string };

/** Paso del stepper en milésimas: la leche avanza de 0.5 L; lo demás, de 1 en 1. */
export const pasoDe = (unidad: Unidad): number =>
  UNIDAD_INFO[unidad].permiteFraccion ? 500 : 1000;

/** Cantidad con la que entra un producto al tocar su tarjeta. */
export const CANTIDAD_INICIAL = '1';

/**
 * Suma `delta` milésimas al texto de cantidad. Devuelve `null` si el resultado es 0 o menos
 * (la línea se quita). Un texto inválido cuenta como 0.
 */
export function sumarCantidad(texto: string, unidad: Unidad, delta: number): string | null {
  const actual = parseCantidad(texto, unidad) ?? 0;
  const siguiente = actual + delta;
  return siguiente <= 0 ? null : cantidadATexto(siguiente);
}

export type PagoEditable = { values: LineaPagoValues; manual: boolean };

/**
 * Monto que se muestra en cada línea de cobro: lo que el usuario escribió o, si no lo tocó,
 * lo que falta para cubrir el total (el primer pago propone el total completo).
 */
export function montosMostrados(total: number, pagos: PagoEditable[]): string[] {
  const salida: string[] = [];
  let acumulado = 0;
  for (const p of pagos) {
    const texto = p.manual ? p.values.monto : centimosToSolesInput(Math.max(total - acumulado, 0));
    salida.push(texto);
    acumulado += centimosDe(texto) ?? 0;
  }
  return salida;
}

export type ResultadoCobro = {
  /** Monto de cada línea que se enviará (las vacías en "fiado" se omiten). */
  pagos: { linea: number; monto: number }[];
  pagado: number;
  saldo: number;
  vuelto: number;
  ok: boolean;
  /** Por qué no se puede cobrar (o aviso de saldo pendiente cuando sí se puede). */
  mensaje: string | null;
};

export function evaluarCobro(args: {
  total: number;
  lineas: LineaPagoValues[];
  /** Hay cliente y se eligió dejar saldo pendiente. */
  fiado: boolean;
  conCliente: boolean;
}): ResultadoCobro {
  const { total, lineas, fiado, conCliente } = args;
  const pagos: { linea: number; monto: number }[] = [];
  let vuelto = 0;
  let invalida = false;
  lineas.forEach((l, i) => {
    const texto = l.monto.trim();
    const monto = centimosDe(texto);
    if (monto === null) {
      // En fiado se admite dejar una línea vacía o en 0.
      if (!(fiado && (texto === '' || Number(texto.replace(',', '.')) === 0))) invalida = true;
      return;
    }
    pagos.push({ linea: i, monto });
    vuelto += vueltoDeLinea(l, monto) ?? 0;
  });
  const pagado = pagos.reduce((t, p) => t + p.monto, 0);
  const saldo = Math.max(total - pagado, 0);
  const base = { pagos, pagado, saldo, vuelto };

  if (total <= 0) return { ...base, ok: false, mensaje: 'Agrega al menos un producto' };
  if (invalida) return { ...base, ok: false, mensaje: 'Ingresa el monto de cada pago' };
  if (pagado > total) {
    return {
      ...base,
      ok: false,
      mensaje: `Los pagos superan el total por ${formatSoles(pagado - total)}`,
    };
  }
  if (pagado < total && !fiado) {
    return {
      ...base,
      ok: false,
      mensaje: `Faltan ${formatSoles(total - pagado)} para completar el pago${
        conCliente ? '' : '. Sin cliente, la venta debe pagarse completa'
      }`,
    };
  }
  return {
    ...base,
    ok: true,
    mensaje: saldo > 0 ? `Quedará ${formatSoles(saldo)} por cobrar al cliente` : null,
  };
}

export type ModoEntrega = 'ahora' | 'retiro' | 'delivery';

/** Lo que elige el usuario: recojo en el local o delivery. */
export type Entrega = 'recojo' | 'delivery';

export const ENTREGAS: readonly Entrega[] = ['recojo', 'delivery'];

/** El modo interno sale de la entrega y, en recojo, de si el cliente se lo lleva ahora. */
export function modoDe(entrega: Entrega, seLoLlevaAhora: boolean): ModoEntrega {
  if (entrega === 'delivery') return 'delivery';
  return seLoLlevaAhora ? 'ahora' : 'retiro';
}

/** Valor de `?entrega=` a estado inicial; `ahora` y `retiro` son los valores antiguos. */
export function entregaInicialDe(param: string | undefined): {
  entrega: Entrega;
  seLoLlevaAhora: boolean;
} {
  if (param === 'delivery') return { entrega: 'delivery', seLoLlevaAhora: true };
  return { entrega: 'recojo', seLoLlevaAhora: param !== 'retiro' };
}

/** Texto del botón final según el modo. */
export const TEXTO_CONFIRMAR: Record<ModoEntrega, string> = {
  ahora: 'Cobrar y entregar',
  retiro: 'Guardar pedido',
  delivery: 'Guardar delivery',
};

/** Dirección de entrega del delivery: una guardada del cliente o una escrita al momento. */
export type DireccionEntrega =
  | { tipo: 'guardada'; id: number }
  | { tipo: 'otra'; texto: string; guardar: boolean };

export type DatosVenta = {
  modo: ModoEntrega;
  clienteId: number | null;
  items: { productoId: number; cantidad: number }[];
  descuento: number;
  notas: string;
  /** Pagos ya validados (solo se usan al vender "ahora"). */
  pagos: PagoCreateInput[];
  /** YYYY-MM-DD o ''. Solo retiro y delivery. */
  fechaCompromiso: string;
  direccion: DireccionEntrega | null;
  /** Céntimos. Solo delivery. */
  costoEnvio: number;
};

type PagoCreateInput = NonNullable<VentaMostradorCreate['pagos']>[number];

export type Solicitud =
  | { endpoint: 'mostrador'; json: VentaMostradorCreate }
  | { endpoint: 'pedido'; json: PedidoCreate };

/**
 * Qué endpoint y qué cuerpo corresponden al modo. "Ahora" va a `/pedidos/mostrador` (ya
 * entregado, con pagos); retiro y delivery van a `/pedidos`, que exige cliente y no recibe pagos.
 * Devuelve `null` si faltan datos obligatorios del modo (ver `faltaParaModo`).
 */
export function armarSolicitud(d: DatosVenta): Solicitud | null {
  const notas = d.notas.trim();
  if (d.modo === 'ahora') {
    return {
      endpoint: 'mostrador',
      json: {
        ...(d.clienteId !== null ? { clienteId: d.clienteId } : {}),
        items: d.items,
        ...(d.descuento > 0 ? { descuento: d.descuento } : {}),
        ...(notas ? { notas } : {}),
        ...(d.pagos.length > 0 ? { pagos: d.pagos } : {}),
      },
    };
  }
  if (d.clienteId === null) return null;
  const base: PedidoCreate = {
    tipoEntrega: d.modo === 'retiro' ? 'retiro' : 'despacho',
    clienteId: d.clienteId,
    items: d.items,
    ...(d.fechaCompromiso ? { fechaCompromiso: d.fechaCompromiso } : {}),
    ...(d.descuento > 0 ? { descuento: d.descuento } : {}),
    ...(notas ? { notas } : {}),
  };
  if (d.modo === 'retiro') return { endpoint: 'pedido', json: base };
  if (!d.direccion) return null;
  return {
    endpoint: 'pedido',
    json: {
      ...base,
      ...(d.costoEnvio > 0 ? { costoEnvio: d.costoEnvio } : {}),
      ...(d.direccion.tipo === 'guardada'
        ? { direccionId: d.direccion.id }
        : { direccionTexto: d.direccion.texto.trim(), guardarDireccion: d.direccion.guardar }),
    },
  };
}

/** Motivo por el que el modo aún no se puede guardar, o `null` si no falta nada propio del modo. */
export function faltaParaModo(args: {
  modo: ModoEntrega;
  hayCliente: boolean;
  direccion: DireccionEntrega | null;
  fechaCompromiso: string;
  hoy: string;
}): string | null {
  const { modo, hayCliente, direccion, fechaCompromiso, hoy } = args;
  if (modo === 'ahora') return null;
  if (!hayCliente) {
    return modo === 'delivery'
      ? 'Elige el cliente para el delivery'
      : 'Elige el cliente que recogerá el pedido';
  }
  if (fechaCompromiso !== '' && fechaCompromiso < hoy)
    return 'La fecha no puede ser anterior a hoy';
  if (modo === 'delivery') {
    if (!direccion) return 'Elige la dirección de entrega';
    if (direccion.tipo === 'otra' && direccion.texto.trim() === '') {
      return 'Escribe la dirección de entrega';
    }
  }
  return null;
}

export type ResultadoAdelanto = { pago: PagoCreate | null; error: string | null };

/**
 * Adelanto opcional de retiro/delivery. Con el bloque cerrado o el monto vacío no hay adelanto;
 * el monto debe ser válido y no superar el total (igualarlo está bien).
 */
export function evaluarAdelanto(args: {
  abierto: boolean;
  values: LineaPagoValues;
  total: number;
}): ResultadoAdelanto {
  const { abierto, values, total } = args;
  const sinAdelanto = { pago: null, error: null };
  if (!abierto || values.monto.trim() === '') return sinAdelanto;
  const monto = centimosDe(values.monto);
  if (monto === null) {
    return { pago: null, error: 'Ingresa un monto válido, con máximo 2 decimales' };
  }
  if (monto > total) {
    return { pago: null, error: `El adelanto no puede superar el total (${formatSoles(total)})` };
  }
  return { pago: { tipo: 'pago', ...aPagoInput(values, monto) }, error: null };
}

/**
 * Aviso tras guardar el pedido: si había adelanto y no se pudo registrar, el pedido ya existe y
 * el usuario debe cobrarlo desde el detalle. `null` si no hay nada que avisar.
 */
export function avisoAdelanto(pago: PagoCreate | null, registrado: boolean): string | null {
  return pago !== null && !registrado
    ? 'El pedido se guardó, pero el adelanto no se registró: regístralo desde el detalle'
    : null;
}

/**
 * Texto de stock de un producto y si se puede agregar. Solo la venta "ahora" necesita stock:
 * en recojo posterior y delivery el pedido se encarga y lo faltante se pide al proveedor.
 */
export function estadoStock(
  disponible: number | null,
  unidad: Unidad,
  ahora: boolean,
): { texto: string; deshabilitado: boolean } {
  if (disponible === null)
    return { texto: ahora ? 'Disponible: …' : 'Stock: …', deshabilitado: false };
  if (disponible <= 0) {
    return ahora
      ? { texto: 'Sin stock', deshabilitado: true }
      : { texto: 'Sin stock · se pedirá', deshabilitado: false };
  }
  const cantidad = formatCantidad(disponible, unidad);
  return { texto: `${ahora ? 'Disponible' : 'Stock'}: ${cantidad}`, deshabilitado: false };
}
