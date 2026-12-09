import { zodResolver } from '@hookform/resolvers/zod';
import { PASSWORD_MIN, ROLES, type UsuarioCreate, usuarioCreate } from '@leche/back/contract';
import { Controller, useForm } from 'react-hook-form';
import '@/shared/lib/zod';
import { Campo } from '@/shared/components/Campo';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { ROL_LABEL } from '@/shared/lib/roles';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import type { Usuario } from '../api/admin';
import { useActualizarUsuario, useCrearUsuario } from '../hooks/useAdmin';
import { PasswordTemporalCampo } from './PasswordTemporalCampo';

export function UsuarioForm({
  usuario,
  esYo,
  onDone,
}: {
  usuario?: Usuario;
  /** Quien edita su propio usuario no puede cambiarse el rol. */
  esYo?: boolean;
  onDone: () => void;
}) {
  const crear = useCrearUsuario();
  const actualizar = useActualizarUsuario();
  const editando = usuario !== undefined;
  const { register, handleSubmit, control, formState } = useForm<UsuarioCreate>({
    // En edición el correo y la contraseña no se muestran; sus valores por defecto ya son válidos.
    resolver: zodResolver(usuarioCreate),
    defaultValues: {
      email: usuario?.email ?? '',
      nombre: usuario?.nombre ?? '',
      rol: usuario?.rol ?? 'ventas',
      passwordTemporal: editando ? 'x'.repeat(PASSWORD_MIN) : '',
    },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit(async (v) => {
    if (usuario) {
      await actualizar.mutateAsync({
        id: usuario.id,
        cambios: { nombre: v.nombre, ...(esYo ? {} : { rol: v.rol }) },
      });
    } else {
      await crear.mutateAsync(v);
    }
    onDone();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {!editando && (
        <Campo id="usr-email" label="Correo" error={errors.email?.message}>
          <Input
            id="usr-email"
            type="email"
            autoComplete="off"
            autoFocus
            inputMode="email"
            {...register('email')}
          />
        </Campo>
      )}
      <Campo id="usr-nombre" label="Nombre" error={errors.nombre?.message}>
        <Input id="usr-nombre" autoComplete="off" {...register('nombre')} />
      </Campo>
      <Campo id="usr-rol" label="Rol" error={errors.rol?.message}>
        <Controller
          control={control}
          name="rol"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange} disabled={esYo}>
              <SelectTrigger id="usr-rol" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {ROL_LABEL[r]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Campo>
      {!editando && (
        <Controller
          control={control}
          name="passwordTemporal"
          render={({ field }) => (
            <PasswordTemporalCampo
              id="usr-password"
              value={field.value}
              onChange={field.onChange}
              error={errors.passwordTemporal?.message}
            />
          )}
        />
      )}
      {esYo && <p className="text-sm text-muted-foreground">No puedes cambiar tu propio rol.</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <SubmitButton pendiente={crear.isPending || actualizar.isPending}>
          {editando ? 'Guardar' : 'Crear usuario'}
        </SubmitButton>
      </div>
    </form>
  );
}
