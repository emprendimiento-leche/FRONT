import { zodResolver } from '@hookform/resolvers/zod';
import { proveedorInput } from '@leche/back/contract';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import '@/shared/lib/zod';
import type { DatosConsulta } from '@/features/documentos/api/documentos';
import { DocumentoInput } from '@/features/documentos/components/DocumentoInput';
import { PropuestaNombre } from '@/features/documentos/components/PropuestaNombre';
import { useNombreAutorrelleno } from '@/features/documentos/hooks/useNombreAutorrelleno';
import { SubmitButton } from '@/shared/components/SubmitButton';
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
  const { register, watch, getValues, setValue, handleSubmit, formState } = useForm<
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
  const documento = watch('documento');
  const nombreAuto = useNombreAutorrelleno(
    () => getValues('nombre') ?? '',
    (n) => setValue('nombre', n, { shouldDirty: true }),
    !!proveedor?.nombre,
  );
  const alRecibirDatos = (datos: DatosConsulta) => {
    nombreAuto.alRecibir(datos.nombre);
    // No hay campo de dirección: va a las notas solo si están vacías.
    if (datos.direccion && !(getValues('notas') ?? '').trim()) {
      const lugar = [datos.direccion, datos.distrito].filter(Boolean).join(', ');
      setValue('notas', `Dirección: ${lugar}`, { shouldDirty: true });
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    if (proveedor) await actualizar.mutateAsync({ id: proveedor.id, cambios: values });
    else await crear.mutateAsync(values);
    onDone();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Campo id="nombre" label="Nombre" error={errors.nombre?.message}>
        <Input
          id="nombre"
          aria-invalid={!!errors.nombre}
          {...register('nombre', { onChange: nombreAuto.marcarManual })}
        />
      </Campo>
      <PropuestaNombre
        propuesta={nombreAuto.propuesta}
        etiqueta="SUNAT devolvió la razón social"
        onReemplazar={nombreAuto.reemplazar}
        onMantener={nombreAuto.mantener}
      />
      <DocumentoInput
        idPrefix="prov"
        entidad="proveedor"
        tipo="RUC"
        numero={documento ?? ''}
        labelNumero="RUC (opcional)"
        // Un RUC vacío significa "sin RUC", no un RUC inválido.
        onNumero={(n) => setValue('documento', n === '' ? undefined : n, { shouldDirty: true })}
        error={errors.documento?.message}
        habilitado={documento !== (proveedor?.documento ?? undefined)}
        {...(proveedor ? { idActual: proveedor.id } : {})}
        onDatos={alRecibirDatos}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="contacto" label="Contacto" error={errors.contacto?.message}>
          <Input id="contacto" {...register('contacto')} />
        </Campo>
        <Campo id="telefono" label="Teléfono" error={errors.telefono?.message}>
          <Input id="telefono" type="tel" inputMode="numeric" {...register('telefono')} />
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
        <SubmitButton pendiente={crear.isPending || actualizar.isPending}>
          {proveedor ? 'Guardar cambios' : 'Crear proveedor'}
        </SubmitButton>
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
