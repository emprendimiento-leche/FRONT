import type {
  ClienteCreate,
  ClienteUpdate,
  DireccionInput,
  DireccionUpdate,
} from '@leche/back/contract';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/shared/api/keys';
import {
  actualizarCliente,
  actualizarDireccion,
  agregarDireccion,
  type ClienteFiltros,
  crearCliente,
  fetchCliente,
  fetchClientes,
} from '../api/clientes';
import { normalizarBusqueda } from '../busqueda';

export const useClientes = (filtros: ClienteFiltros) =>
  useInfiniteQuery({
    queryKey: qk.clientesLista(filtros),
    queryFn: ({ pageParam }) => fetchClientes(filtros, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (ultima) => ultima.nextCursor ?? undefined,
  });

/** Búsqueda corta para el combobox del pedido. */
export function useBuscarClientes(texto: string) {
  const q = normalizarBusqueda(texto);
  return useQuery({
    queryKey: qk.clientesLista({ q, activo: true, corto: true }),
    queryFn: () => fetchClientes({ ...(q ? { q } : {}), activo: true }, undefined, 8),
    staleTime: 30_000,
  });
}

export const useCliente = (id: number | null) =>
  useQuery({
    queryKey: qk.cliente(id ?? 0),
    queryFn: () => fetchCliente(id as number),
    enabled: id !== null,
  });

export function useCrearCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (json: ClienteCreate) => crearCliente(json),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.clientes });
      toast.success('Cliente registrado');
    },
  });
}

export function useActualizarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: number; cambios: ClienteUpdate; mensaje?: string }) =>
      actualizarCliente(v.id, v.cambios),
    onSuccess: async (_d, v) => {
      await qc.invalidateQueries({ queryKey: qk.clientes });
      toast.success(v.mensaje ?? 'Cliente actualizado');
    },
  });
}

export function useAgregarDireccion(clienteId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (json: DireccionInput) => agregarDireccion(clienteId, json),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.clientes });
      toast.success('Dirección agregada');
    },
  });
}

export function useActualizarDireccion(clienteId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { dirId: number; cambios: DireccionUpdate; mensaje?: string }) =>
      actualizarDireccion(clienteId, v.dirId, v.cambios),
    onSuccess: async (_d, v) => {
      await qc.invalidateQueries({ queryKey: qk.clientes });
      toast.success(v.mensaje ?? 'Dirección actualizada');
    },
  });
}
