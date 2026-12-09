import type { CompraAnular, CompraCreate } from '@leche/back/contract';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/shared/api/keys';
import {
  anularCompra,
  type CompraFiltros,
  crearCompra,
  fetchCompra,
  fetchCompras,
  fetchPorPedir,
} from '../api/compras';

export const useCompras = (filtros: CompraFiltros) =>
  useInfiniteQuery({
    queryKey: qk.comprasLista(filtros),
    queryFn: ({ pageParam }) => fetchCompras(filtros, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (ultima) => ultima.nextCursor ?? undefined,
  });

export const useCompra = (id: number) =>
  useQuery({ queryKey: qk.compra(id), queryFn: () => fetchCompra(id) });

export function useCrearCompra() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (json: CompraCreate) => crearCompra(json),
    onSuccess: async () => {
      // La compra crea lotes y movimientos: el inventario también cambia.
      await Promise.all([
        qc.invalidateQueries({ queryKey: qk.compras }),
        qc.invalidateQueries({ queryKey: qk.inventario }),
      ]);
      toast.success('Compra registrada');
    },
  });
}

export function useAnularCompra(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (json: CompraAnular) => anularCompra(id, json),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: qk.compras }),
        qc.invalidateQueries({ queryKey: qk.inventario }),
      ]);
      toast.success('Compra anulada');
    },
  });
}

/** Lo encargado en pedidos abiertos menos el stock; siempre se refresca al volver a la pantalla. */
export const usePorPedir = (hasta?: string) =>
  useQuery({
    queryKey: qk.porPedir(hasta),
    queryFn: () => fetchPorPedir(hasta),
    refetchOnMount: 'always',
  });
