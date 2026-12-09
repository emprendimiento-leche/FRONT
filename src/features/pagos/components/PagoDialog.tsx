import { pagoCreate, saldo, type TipoPago } from '@leche/back/contract';
import { useState } from 'react';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { enfocarPrimerError } from '@/shared/lib/focus';
import { centimosToSolesInput, formatSoles } from '@/shared/lib/money';
import { useRegistrarPago } from '../hooks/usePagos';
import { aPagoInput, centimosDe, type LineaPagoValues, lineaPagoVacia } from '../lineaPago';
import { LineaPago } from './LineaPago';

export type PedidoCobrable = { id: number; total: number; totalPagado: number };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tipo: TipoPago;
  pedido: PedidoCobrable;
};

/** Registrar un pago (por defecto, el saldo) o una devolución (por defecto, lo pagado). */
export function PagoDialog({ open, onOpenChange, tipo, pedido }: Props) {
  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      title={tipo === 'pago' ? `Registrar pago · pedido #${pedido.id}` : 'Registrar devolución'}
      description={
        tipo === 'pago'
          ? `Saldo por cobrar: ${formatSoles(saldo(pedido.total, pedido.totalPagado))}`
          : `Pagado hasta ahora: ${formatSoles(pedido.totalPagado)}`
      }
    >
      {/* El formulario se monta al abrir: así cada apertura parte de los valores por defecto. */}
      {open && <Formulario tipo={tipo} pedido={pedido} onListo={() => onOpenChange(false)} />}
    </ResponsiveModal>
  );
}

function Formulario({
  tipo,
  pedido,
  onListo,
}: {
  tipo: TipoPago;
  pedido: PedidoCobrable;
  onListo: () => void;
}) {
  const maximo = tipo === 'pago' ? saldo(pedido.total, pedido.totalPagado) : pedido.totalPagado;
  const registrar = useRegistrarPago(pedido.id);
  const [linea, setLinea] = useState<LineaPagoValues>(lineaPagoVacia(centimosToSolesInput(maximo)));
  const [errores, setErrores] = useState<{ monto?: string; referencia?: string }>({});

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const formulario = e.currentTarget;
    const monto = centimosDe(linea.monto);
    const nuevos: { monto?: string; referencia?: string } = {};
    if (monto === null) nuevos.monto = 'Ingresa un monto válido, con máximo 2 decimales';
    else if (monto > maximo) {
      nuevos.monto =
        tipo === 'pago'
          ? `No puede superar el saldo (${formatSoles(maximo)})`
          : `No puede superar lo pagado (${formatSoles(maximo)})`;
    }
    const payload =
      monto === null ? null : pagoCreate.safeParse({ tipo, ...aPagoInput(linea, monto) });
    if (payload && !payload.success && !nuevos.monto) {
      nuevos.referencia = payload.error.issues[0]?.message ?? 'Dato inválido';
    }
    setErrores(nuevos);
    if (!payload?.success || nuevos.monto) {
      enfocarPrimerError(formulario);
      return;
    }
    registrar.mutate(payload.data, { onSuccess: onListo });
  };

  return (
    <form onSubmit={enviar} noValidate className="space-y-4">
      <LineaPago
        value={linea}
        onChange={setLinea}
        conVuelto={tipo === 'pago'}
        errorMonto={errores.monto}
        errorReferencia={errores.referencia}
      />
      <SubmitButton size="lg" className="h-12 w-full" pendiente={registrar.isPending}>
        {tipo === 'pago' ? 'Registrar pago' : 'Registrar devolución'}
      </SubmitButton>
    </form>
  );
}
