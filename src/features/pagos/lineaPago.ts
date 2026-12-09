import { type MetodoPago, vuelto } from '@leche/back/contract';
import { esSolesValido, solesToCentimos } from '@/shared/lib/money';

/** Una línea de cobro tal como se edita en pantalla (todo texto). */
export type LineaPagoValues = {
  metodo: MetodoPago;
  monto: string;
  referencia: string;
  /** Solo efectivo: lo que entrega el cliente, para calcular el vuelto. */
  recibido: string;
};

/** Yape, Plin y transferencia llevan número de operación. */
export const requiereReferencia = (m: MetodoPago): boolean =>
  m === 'yape' || m === 'plin' || m === 'transferencia';

export const lineaPagoVacia = (monto = ''): LineaPagoValues => ({
  metodo: 'efectivo',
  monto,
  referencia: '',
  recibido: '',
});

/** Céntimos de un texto en soles; `null` si no es válido o es 0. */
export function centimosDe(texto: string): number | null {
  if (!esSolesValido(texto)) return null;
  const c = solesToCentimos(texto);
  return c > 0 ? c : null;
}

/** Vuelto de una línea en efectivo; `null` si no aplica (otro método o sin "recibido"). */
export function vueltoDeLinea(l: LineaPagoValues, monto: number | null): number | null {
  if (l.metodo !== 'efectivo' || monto === null) return null;
  const recibido = centimosDe(l.recibido);
  return recibido === null ? null : vuelto(recibido, monto);
}

/** Carga útil de la API para una línea ya validada. */
export function aPagoInput(l: LineaPagoValues, monto: number) {
  const referencia = requiereReferencia(l.metodo) ? l.referencia.trim() : '';
  return { metodo: l.metodo, monto, ...(referencia ? { referencia } : {}) };
}
