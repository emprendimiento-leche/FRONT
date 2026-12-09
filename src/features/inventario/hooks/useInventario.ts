import type { AjusteCreate, MermaCreate } from '@leche/back/contract';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/shared/api/keys';
import {
  fetchKardex,
  fetchLotes,
  fetchStock,
  type LoteFiltros,
  registrarAjuste,
  registrarMerma,
} from '../api/inventario';

export const useStock = () => useQuery({ queryKey: qk.stock, queryFn: fetchStock });

export const useLotes = (filtros: LoteFiltros, enabled = true) =>
  useQuery({ queryKey: qk.lotes(filtros), queryFn: () => fetchLotes(filtros), enabled });

export const useKardex = (productoId: number | undefined) =>
  useInfiniteQuery({
    queryKey: qk.kardex(productoId ?? 0),
    queryFn: ({ pageParam }) => fetchKardex(productoId ?? 0, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (ultima) => ultima.nextCursor ?? undefined,
    enabled: productoId !== undefined,
  });

function useMutacionInventario<T>(fn: (json: T) => Promise<unknown>, mensaje: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.inventario });
      toast.success(mensaje);
    },
  });
}

export const useRegistrarMerma = () =>
  useMutacionInventario((json: MermaCreate) => registrarMerma(json), 'Merma registrada');
export const useRegistrarAjuste = () =>
  useMutacionInventario((json: AjusteCreate) => registrarAjuste(json), 'Ajuste registrado');
