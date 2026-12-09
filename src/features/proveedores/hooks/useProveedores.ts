import type { ProveedorInput, ProveedorUpdate } from '@leche/back/contract';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/shared/api/keys';
import {
  actualizarProveedor,
  crearProveedor,
  fetchProveedores,
  fetchProveedoresSelector,
  type ProveedorFiltros,
} from '../api/proveedores';

export const useProveedores = (filtros: ProveedorFiltros) =>
  useInfiniteQuery({
    queryKey: qk.proveedoresLista(filtros),
    queryFn: ({ pageParam }) => fetchProveedores(filtros, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (ultima) => ultima.nextCursor ?? undefined,
  });

export const useProveedoresActivos = () =>
  useQuery({
    queryKey: qk.proveedoresActivos,
    queryFn: () => fetchProveedoresSelector(true),
    staleTime: 60_000,
  });

export const useProveedoresTodos = () =>
  useQuery({
    queryKey: qk.proveedoresTodos,
    queryFn: () => fetchProveedoresSelector(false),
    staleTime: 60_000,
  });

export function useCrearProveedor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (json: ProveedorInput) => crearProveedor(json),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.proveedores });
      toast.success('Proveedor creado');
    },
  });
}

export function useActualizarProveedor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, cambios }: { id: number; cambios: ProveedorUpdate; mensaje?: string }) =>
      actualizarProveedor(id, cambios),
    onSuccess: async (_proveedor, { mensaje }) => {
      await qc.invalidateQueries({ queryKey: qk.proveedores });
      toast.success(mensaje ?? 'Proveedor actualizado');
    },
  });
}
