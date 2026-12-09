import type { PedidoCreate } from '@leche/back/contract';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/shared/api/keys';
import {
  actualizarPedido,
  crearPedido,
  fetchPedido,
  fetchPedidos,
  fetchTablero,
  type PedidoFiltros,
} from '../api/pedidos';

export const usePedidos = (filtros: PedidoFiltros) =>
  useInfiniteQuery({
    queryKey: qk.pedidosLista(filtros),
    queryFn: ({ pageParam }) => fetchPedidos(filtros, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (ultima) => ultima.nextCursor ?? undefined,
  });

export const usePedido = (id: number) =>
  useQuery({ queryKey: qk.pedido(id), queryFn: () => fetchPedido(id) });

/** Pedidos abiertos + finalizados hoy; se refresca solo mientras la pestaña está visible. */
export const useTablero = (refrescarCada: number | false = 20_000) =>
  useQuery({
    queryKey: qk.tablero,
    queryFn: fetchTablero,
    refetchInterval: refrescarCada,
    refetchIntervalInBackground: false,
  });

export function useCrearPedido() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (json: PedidoCreate) => crearPedido(json),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.pedidos });
      toast.success('Pedido registrado');
    },
  });
}

export function useActualizarPedido(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (json: PedidoCreate) => actualizarPedido(id, json),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.pedidos });
      toast.success('Pedido actualizado');
    },
  });
}
