import { zodResolver } from '@hookform/resolvers/zod';
import { cambiarPasswordSchema } from '@leche/back/contract';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import '@/shared/lib/zod';
import { errorMessage } from '@/shared/api/client';
import { qk } from '@/shared/api/keys';
import { Campo } from '@/shared/components/Campo';
import { PasswordInput } from '@/shared/components/PasswordInput';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { Button } from '@/shared/ui/button';
import { cambiarPassword } from '../api/auth';
import { useLogout } from '../hooks/useLogout';
import { useMe } from '../hooks/useMe';
import { AccesoLayout } from './AccesoLayout';

// La confirmación solo se valida en el cliente: no viaja a BACK.
export const cambiarPasswordForm = cambiarPasswordSchema
  .extend({ confirmar: z.string().min(1, 'Requerido') })
  .refine((v) => v.nueva === v.confirmar, {
    path: ['confirmar'],
    message: 'Las contraseñas no coinciden',
  });
type FormValues = z.input<typeof cambiarPasswordForm>;

export function CambiarPasswordPage() {
  const { data: me } = useMe();
  const router = useRouter();
  const qc = useQueryClient();
  const salir = useLogout();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(cambiarPasswordForm),
    defaultValues: { actual: '', nueva: '', confirmar: '' },
  });
  const { errors, isSubmitting } = formState;
  const obligatorio = me?.debeCambiarPassword === true;

  const onSubmit = handleSubmit(async ({ actual, nueva }) => {
    setError(null);
    try {
      const { user } = await cambiarPassword({ actual, nueva });
      qc.setQueryData(qk.me, user);
      await qc.invalidateQueries({ queryKey: qk.me });
      toast.success('Contraseña actualizada');
      router.history.push('/');
    } catch (err) {
      // Una contraseña actual incorrecta (401 INVALID_CREDENTIALS) se muestra aquí, sin ir al login.
      setError(errorMessage(err));
    }
  });

  return (
    <AccesoLayout titulo="Cambiar contraseña">
      {obligatorio && (
        <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
          Por seguridad, cambia la contraseña temporal.
        </p>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Campo id="cp-actual" label="Contraseña actual" error={errors.actual?.message}>
          <PasswordInput
            id="cp-actual"
            autoComplete="current-password"
            autoFocus
            {...register('actual')}
          />
        </Campo>
        <Campo id="cp-nueva" label="Contraseña nueva" error={errors.nueva?.message}>
          <PasswordInput id="cp-nueva" autoComplete="new-password" {...register('nueva')} />
        </Campo>
        <Campo
          id="cp-confirmar"
          label="Repite la contraseña nueva"
          error={errors.confirmar?.message}
        >
          <PasswordInput id="cp-confirmar" autoComplete="new-password" {...register('confirmar')} />
        </Campo>
        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <SubmitButton pendiente={isSubmitting} className="w-full">
          Cambiar contraseña
        </SubmitButton>
      </form>
      {obligatorio ? (
        <Button type="button" variant="link" className="w-full" onClick={() => void salir()}>
          Cerrar sesión
        </Button>
      ) : (
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          onClick={() => router.history.push('/')}
        >
          Cancelar
        </Button>
      )}
    </AccesoLayout>
  );
}
