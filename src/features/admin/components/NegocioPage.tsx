import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import '@/shared/lib/zod';
import { useConfig } from '@/features/auth/hooks/useMe';
import { Campo } from '@/shared/components/Campo';
import { EstadoError, ListaSkeleton } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { Input } from '@/shared/ui/input';
import { useGuardarConfiguracion } from '../hooks/useAdmin';
import { type NegocioEntrada, type NegocioSalida, negocioFormSchema } from '../lib/negocioForm';

export function NegocioPage() {
  const query = useConfig();
  return (
    <>
      <PageHeader descripcion="Estos datos aparecen en los mensajes y en la página de seguimiento." />
      {query.isPending ? (
        <ListaSkeleton filas={3} />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <NegocioForm config={query.data} />
      )}
    </>
  );
}

function NegocioForm({ config }: { config: Record<string, string | undefined> }) {
  const guardar = useGuardarConfiguracion();
  const { register, handleSubmit, formState } = useForm<NegocioEntrada, unknown, NegocioSalida>({
    resolver: zodResolver(negocioFormSchema),
    defaultValues: {
      nombre_negocio: config.nombre_negocio ?? '',
      telefono_negocio: config.telefono_negocio ?? '',
      direccion_negocio: config.direccion_negocio ?? '',
      dias_por_vencer: config.dias_por_vencer ?? '7',
    },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit(async (v) => {
    await guardar.mutateAsync(v);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-xl space-y-4">
      <Campo id="neg-nombre" label="Nombre del negocio" error={errors.nombre_negocio?.message}>
        <Input id="neg-nombre" autoComplete="off" {...register('nombre_negocio')} />
      </Campo>
      <Campo
        id="neg-telefono"
        label="Teléfono (9 dígitos)"
        error={errors.telefono_negocio?.message}
      >
        <Input
          id="neg-telefono"
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          maxLength={9}
          {...register('telefono_negocio')}
        />
      </Campo>
      <Campo id="neg-direccion" label="Dirección" error={errors.direccion_negocio?.message}>
        <Input id="neg-direccion" autoComplete="off" {...register('direccion_negocio')} />
      </Campo>
      <Campo
        id="neg-dias"
        label="Avisar lotes que vencen en N días"
        error={errors.dias_por_vencer?.message}
      >
        <Input
          id="neg-dias"
          inputMode="numeric"
          autoComplete="off"
          className="max-w-32"
          {...register('dias_por_vencer')}
        />
      </Campo>
      <SubmitButton pendiente={guardar.isPending}>Guardar cambios</SubmitButton>
    </form>
  );
}
