import type { PrecioUpdate, ProductoCreate, ProductoUpdate } from '@leche/back/contract';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/shared/api/keys';
import {
  actualizarProducto,
  cambiarPrecio,
  crearProducto,
  fetchPrecios,
  fetchProductos,
  fetchProductosSelector,
  type ProductoFiltros,
} from '../api/productos';

export const useProductos = (filtros: ProductoFiltros) =>
  useInfiniteQuery({
    queryKey: qk.productosLista(filtros),
    queryFn: ({ pageParam }) => fetchProductos(filtros, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (ultima) => ultima.nextCursor ?? undefined,
  });

export const useProductosActivos = () =>
  useQuery({
    queryKey: qk.productosActivos,
    queryFn: () => fetchProductosSelector(true),
    staleTime: 60_000,
  });

export const useProductosTodos = () =>
  useQuery({
    queryKey: qk.productosTodos,
    queryFn: () => fetchProductosSelector(false),
    staleTime: 60_000,
  });

export const usePrecios = (id: number, enabled: boolean) =>
  useQuery({ queryKey: qk.precios(id), queryFn: () => fetchPrecios(id), enabled });

export function useCrearProducto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (json: ProductoCreate) => crearProducto(json),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.productos });
      toast.success('Producto creado');
    },
  });
}

export function useActualizarProducto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, cambios }: { id: number; cambios: ProductoUpdate; mensaje?: string }) =>
      actualizarProducto(id, cambios),
    onSuccess: async (_producto, { mensaje }) => {
      await qc.invalidateQueries({ queryKey: qk.productos });
      toast.success(mensaje ?? 'Producto actualizado');
    },
  });
}

export function useCambiarPrecio() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...json }: { id: number } & PrecioUpdate) => cambiarPrecio(id, json),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.productos });
      toast.success('Precio actualizado');
    },
  });
}
