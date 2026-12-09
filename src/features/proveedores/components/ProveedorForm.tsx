import { zodResolver } from '@hookform/resolvers/zod';
import { proveedorInput } from '@leche/back/contract';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import '@/shared/lib/zod';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import type { Proveedor } from '../api/proveedores';
import { useActualizarProveedor, useCrearProveedor } from '../hooks/useProveedores';

type Valores = z.input<typeof proveedorInput>;

export function ProveedorForm({
  proveedor,
  onDone,
}: {
  proveedor?: Proveedor;
  onDone: () => void;
}) {
  const crear = useCrearProveedor();
  const actualizar = useActualizarProveedor();
  const { register, handleSubmit, formState } = useForm<
    Valores,
    unknown,
    z.output<typeof proveedorInput>
  >({
    resolver: zodResolver(proveedorInput),
    defaultValues: {
      documento: proveedor?.documento ?? '',
      nombre: proveedor?.nombre ?? '',
      contacto: proveedor?.contacto ?? '',
      telefono: proveedor?.telefono ?? '',
      email: proveedor?.email ?? '',
      notas: proveedor?.notas ?? '',
    },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit(async (values) => {
    if (proveedor) await actualizar.mutateAsync({ id: proveedor.id, cambios: values });
    else await crear.mutateAsync(values);
    onDone();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Campo id="nombre" label="Nombre" error={errors.nombre?.message}>
        <Input id="nombre" aria-invalid={!!errors.nombre} {...register('nombre')} />
      </Campo>
      <Campo id="documento" label="RUC (opcional)" error={errors.documento?.message}>
        <Input
          id="documento"
          inputMode="numeric"
          maxLength={11}
          aria-invalid={!!errors.documento}
          // Un RUC vacío significa "sin RUC", no un RUC inválido.
          {...register('documento', {
            setValueAs: (v: string) => (v.trim() === '' ? undefined : v),
          })}
        />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="contacto" label="Contacto" error={errors.contacto?.message}>
          <Input id="contacto" {...register('contacto')} />
        </Campo>
        <Campo id="telefono" label="Teléfono" error={errors.telefono?.message}>
          <Input id="telefono" type="tel" {...register('telefono')} />
        </Campo>
      </div>
      <Campo id="email" label="Email" error={errors.email?.message}>
        <Input id="email" type="email" aria-invalid={!!errors.email} {...register('email')} />
      </Campo>
      <Campo id="notas" label="Notas" error={errors.notas?.message}>
        <Textarea id="notas" rows={3} {...register('notas')} />
      </Campo>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={crear.isPending || actualizar.isPending}>
          {proveedor ? 'Guardar cambios' : 'Crear proveedor'}
        </Button>
      </div>
    </form>
  );
}

function Campo({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
