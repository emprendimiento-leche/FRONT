import type { PagoAnular, PagoCreate, VentaMostradorCreate } from '@leche/back/contract';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/shared/api/keys';
import { anularPago, crearVentaMostrador, fetchCobranzas, registrarPago } from '../api/pagos';

export const useCobranzas = () => useQuery({ queryKey: qk.cobranzas, queryFn: fetchCobranzas });

/** Un pago cambia el pedido, el tablero, el saldo del cliente y las cobranzas. */
function useInvalidarCobros() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: qk.pedidos }),
      qc.invalidateQueries({ queryKey: qk.clientes }),
      qc.invalidateQueries({ queryKey: qk.cobranzas }),
    ]);
}

export function useRegistrarPago(pedidoId: number) {
  const invalidar = useInvalidarCobros();
  return useMutation({
    mutationFn: (json: PagoCreate) => registrarPago(pedidoId, json),
    onSuccess: async (_d, v) => {
      await invalidar();
      toast.success(v.tipo === 'pago' ? 'Pago registrado' : 'Devolución registrada');
    },
  });
}

export function useAnularPago() {
  const invalidar = useInvalidarCobros();
  return useMutation({
    mutationFn: (v: { id: number } & PagoAnular) => anularPago(v.id, { motivo: v.motivo }),
    onSuccess: async () => {
      await invalidar();
      toast.success('Pago anulado');
    },
  });
}

export function useVentaMostrador() {
  const invalidar = useInvalidarCobros();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (json: VentaMostradorCreate) => crearVentaMostrador(json),
    onSuccess: async () => {
      await Promise.all([invalidar(), qc.invalidateQueries({ queryKey: qk.inventario })]);
    },
  });
}
