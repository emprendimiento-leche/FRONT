import type { ConfiguracionUpdate, UsuarioUpdate } from '@leche/back/contract';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/shared/api/keys';
import {
  actualizarUsuario,
  crearUsuario,
  type EntidadAuditoria,
  fetchAuditoria,
  fetchUsuarios,
  guardarConfiguracion,
  restablecerPassword,
} from '../api/admin';

export const useUsuarios = () => useQuery({ queryKey: qk.usuarios, queryFn: fetchUsuarios });

export function useCrearUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: crearUsuario,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: qk.usuarios }),
        qc.invalidateQueries({ queryKey: ['auditoria'] }),
      ]);
      toast.success('Usuario creado');
    },
  });
}

export function useActualizarUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, cambios }: { id: number; cambios: UsuarioUpdate; mensaje?: string }) =>
      actualizarUsuario(id, cambios),
    onSuccess: async (_u, { mensaje }) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: qk.usuarios }),
        qc.invalidateQueries({ queryKey: ['auditoria'] }),
      ]);
      toast.success(mensaje ?? 'Usuario actualizado');
    },
  });
}

export function useRestablecerPassword() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, passwordTemporal }: { id: number; passwordTemporal: string }) =>
      restablecerPassword(id, { passwordTemporal }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: qk.usuarios }),
        qc.invalidateQueries({ queryKey: ['auditoria'] }),
      ]);
    },
  });
}

export function useGuardarConfiguracion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cambios: ConfiguracionUpdate) => guardarConfiguracion(cambios),
    onSuccess: async (config) => {
      qc.setQueryData(qk.config, config);
      await qc.invalidateQueries({ queryKey: ['auditoria'] });
      toast.success('Cambios guardados');
    },
  });
}

export const useAuditoria = (entidad: EntidadAuditoria | undefined) =>
  useInfiniteQuery({
    queryKey: qk.auditoria(entidad),
    queryFn: ({ pageParam }) => fetchAuditoria(entidad, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (ultima) => ultima.nextCursor ?? undefined,
  });
