import type { CategoriaUpdate } from '@leche/back/contract';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/shared/api/keys';
import { actualizarCategoria, crearCategoria, fetchCategorias } from '../api/categorias';

export const useCategorias = () =>
  useQuery({ queryKey: qk.categorias, queryFn: fetchCategorias, select: (p) => p.items });

export function useCrearCategoria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: crearCategoria,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.categorias });
      toast.success('Categoría creada');
    },
  });
}

export function useActualizarCategoria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, cambios }: { id: number; cambios: CategoriaUpdate; mensaje?: string }) =>
      actualizarCategoria(id, cambios),
    onSuccess: async (_categoria, { mensaje }) => {
      // El nombre de la categoría aparece también en la lista de productos.
      await Promise.all([
        qc.invalidateQueries({ queryKey: qk.categorias }),
        qc.invalidateQueries({ queryKey: qk.productos }),
      ]);
      toast.success(mensaje ?? 'Categoría actualizada');
    },
  });
}
