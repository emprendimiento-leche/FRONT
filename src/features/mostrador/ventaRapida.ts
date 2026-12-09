import { parseCantidad, UNIDAD_INFO, type Unidad } from '@leche/back/contract';
import { centimosDe, type LineaPagoValues, vueltoDeLinea } from '@/features/pagos/lineaPago';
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

  if (total <= 0) return { ...base, ok: false, mensaje: 'Agrega productos a la venta' };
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
