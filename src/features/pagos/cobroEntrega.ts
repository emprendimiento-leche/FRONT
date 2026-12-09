import { type PagoCreate, pagoCreate, saldo } from '@leche/back/contract';
import { formatSoles } from '@/shared/lib/money';
import { aPagoInput, centimosDe, type LineaPagoValues } from './lineaPago';

/** Saldo por cobrar de un pedido al entregarlo; 0 si no se conocen sus montos. */
export const saldoAlEntregar = (p: { total?: number; totalPagado?: number }): number =>
  p.total === undefined ? 0 : saldo(p.total, p.totalPagado ?? 0);

export type DecisionCobro = { pago: PagoCreate | null; error: string | null };

/**
 * Qué se cobra al marcar un pedido como entregado: con el cobro apagado o sin saldo no hay
 * pago (queda como deuda); si no, el monto debe ser válido y no superar el saldo.
 */
export function decidirCobroEntrega(args: {
  activo: boolean;
  saldo: number;
  linea: LineaPagoValues;
}): DecisionCobro {
  const { activo, saldo: pendiente, linea } = args;
  if (!activo || pendiente <= 0) return { pago: null, error: null };
  const monto = centimosDe(linea.monto);
  if (monto === null)
    return { pago: null, error: 'Ingresa un monto válido, con máximo 2 decimales' };
  if (monto > pendiente) {
    return { pago: null, error: `No puede superar el saldo (${formatSoles(pendiente)})` };
  }
  const parsed = pagoCreate.safeParse({ tipo: 'pago', ...aPagoInput(linea, monto) });
  if (!parsed.success) {
    return { pago: null, error: parsed.error.issues[0]?.message ?? 'Dato inválido' };
  }
  return { pago: parsed.data, error: null };
}

/** Aviso si el pedido ya se entregó pero el cobro no se pudo registrar; `null` si todo bien. */
export const avisoCobroFallido = (pago: PagoCreate | null, registrado: boolean): string | null =>
  pago !== null && !registrado
    ? 'Se entregó, pero el cobro no se registró: regístralo desde el detalle'
    : null;
