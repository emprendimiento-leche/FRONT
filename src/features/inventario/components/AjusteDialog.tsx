import { zodResolver } from '@hookform/resolvers/zod';
import { formatCantidad, hoyLima, UNIDAD_INFO, type Unidad } from '@leche/back/contract';
import { useMemo, useRef } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useProductosActivos } from '@/features/productos/hooks/useProductos';
import { Campo } from '@/shared/components/Campo';
import { EstadoError } from '@/shared/components/Estados';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { formatFechaNegocio } from '@/shared/lib/dates';
import '@/shared/lib/zod';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Textarea } from '@/shared/ui/textarea';
import {
  type AjusteFormValues,
  aAjustePayload,
  ajusteInicial,
  crearAjusteFormSchema,
  usaLoteExistente,
} from '../ajusteFormSchema';
import { useLotes, useRegistrarAjuste } from '../hooks/useInventario';

export function AjusteDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      title="Ajuste de inventario"
      description="Corrige el stock de un producto y deja anotado el motivo en los movimientos."
    >
      {open && <AjusteForm onDone={() => onOpenChange(false)} />}
    </ResponsiveModal>
  );
}

const OPCIONES_DIRECCION = [
  { value: 'sumar', label: 'Sumar' },
  { value: 'restar', label: 'Restar' },
] as const;
const OPCIONES_MODO = [
  { value: 'existente', label: 'A un lote existente' },
  { value: 'nuevo', label: 'Lote nuevo' },
] as const;

function AjusteForm({ onDone }: { onDone: () => void }) {
  const productos = useProductosActivos();
  if (productos.isPending) return <p className="text-sm text-muted-foreground">Cargando…</p>;
  if (productos.isError)
    return <EstadoError error={productos.error} onRetry={() => productos.refetch()} />;
  return <Formulario productos={productos.data} onDone={onDone} />;
}

function Formulario({
  productos,
  onDone,
}: {
  productos: { id: number; nombre: string; unidad: Unidad; perecible: boolean }[];
  onDone: () => void;
}) {
  const registrar = useRegistrarAjuste();
  const hoy = hoyLima();
  // El esquema depende de los lotes cargados, que dependen de lo elegido en el propio
  // formulario: se guarda en una ref y el resolver siempre usa el más reciente.
  const schemaRef = useRef<ReturnType<typeof crearAjusteFormSchema> | null>(null);
  const { register, control, handleSubmit, formState, setValue, resetField } =
    useForm<AjusteFormValues>({
      defaultValues: ajusteInicial(),
      resolver: (values, ctx, opts) =>
        zodResolver(schemaRef.current ?? crearAjusteFormSchema(productos, [], hoy))(
          values,
          ctx,
          opts,
        ),
    });
  const { errors } = formState;
  const v = useWatch({ control });
  const direccion = v.direccion ?? 'sumar';
  const modo = v.modo ?? 'existente';
  const producto = productos.find((p) => String(p.id) === v.productoId);
  const info = producto ? UNIDAD_INFO[producto.unidad] : null;
  const necesitaLote = usaLoteExistente({ direccion, modo });
  const lotes = useLotes({ productoId: Number(v.productoId) }, necesitaLote && !!producto);
  schemaRef.current = useMemo(
    () => crearAjusteFormSchema(productos, lotes.data ?? [], hoy),
    [productos, lotes.data, hoy],
  );

  const onSubmit = handleSubmit(async (values) => {
    const unidad = productos.find((p) => String(p.id) === values.productoId)?.unidad ?? 'unidad';
    await registrar.mutateAsync(aAjustePayload(values, unidad));
    onDone();
  });

  const segmentado = (
    nombre: 'direccion' | 'modo',
    opciones: readonly {
      value: AjusteFormValues['direccion'] | AjusteFormValues['modo'];
      label: string;
    }[],
    etiqueta: string,
  ) => (
    <fieldset className="space-y-1.5">
      <legend className="text-sm leading-none font-medium">{etiqueta}</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        {opciones.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={v[nombre] === o.value}
            onClick={() => {
              setValue(nombre, o.value);
              resetField('loteId');
            }}
            className={cn(
              'min-h-11 rounded-md px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
              v[nombre] === o.value ? 'bg-background shadow-sm' : 'text-muted-foreground',
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Campo id="ajuste-producto" label="Producto" error={errors.productoId?.message}>
        <Controller
          control={control}
          name="productoId"
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={(val) => {
                field.onChange(val);
                resetField('loteId');
              }}
            >
              <SelectTrigger ref={field.ref} id="ajuste-producto" className="w-full">
                <SelectValue placeholder="Selecciona un producto" />
              </SelectTrigger>
              <SelectContent>
                {productos.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>
                    {p.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Campo>
      {segmentado('direccion', OPCIONES_DIRECCION, 'Tipo de ajuste')}
      {direccion === 'sumar' && segmentado('modo', OPCIONES_MODO, 'Dónde sumar')}

      {necesitaLote && producto && (
        <Campo id="ajuste-lote" label="Lote" error={errors.loteId?.message}>
          <Controller
            control={control}
            name="loteId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger ref={field.ref} id="ajuste-lote" className="w-full">
                  <SelectValue
                    placeholder={lotes.isPending ? 'Cargando lotes…' : 'Selecciona un lote'}
                  />
                </SelectTrigger>
                <SelectContent>
                  {(lotes.data ?? []).map((l) => (
                    <SelectItem key={l.id} value={String(l.id)}>
                      {l.codigoLote} · {formatCantidad(l.cantidadActual, l.unidad)}
                      {l.fechaVencimiento
                        ? ` · vence ${formatFechaNegocio(l.fechaVencimiento)}`
                        : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {lotes.isSuccess && lotes.data.length === 0 && (
            <p className="text-sm text-muted-foreground">Este producto no tiene lotes con stock.</p>
          )}
        </Campo>
      )}

      <Campo
        id="ajuste-cantidad"
        label={info ? `Cantidad (${info.abrev})` : 'Cantidad'}
        error={errors.cantidad?.message}
      >
        <Input
          id="ajuste-cantidad"
          inputMode={info?.permiteFraccion ? 'decimal' : 'numeric'}
          autoComplete="off"
          aria-invalid={!!errors.cantidad}
          {...register('cantidad')}
        />
      </Campo>

      {direccion === 'sumar' && modo === 'nuevo' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="ajuste-costo" label="Costo unitario (S/)" error={errors.costo?.message}>
            <Input
              id="ajuste-costo"
              inputMode="decimal"
              placeholder="0.00"
              autoComplete="off"
              aria-invalid={!!errors.costo}
              {...register('costo')}
            />
          </Campo>
          <Campo
            id="ajuste-vencimiento"
            label={producto?.perecible === false ? 'Vencimiento (opcional)' : 'Vencimiento'}
            error={errors.fechaVencimiento?.message}
          >
            <Input
              id="ajuste-vencimiento"
              type="date"
              min={hoy}
              aria-invalid={!!errors.fechaVencimiento}
              {...register('fechaVencimiento')}
            />
          </Campo>
        </div>
      )}

      <Campo id="ajuste-motivo" label="Motivo" error={errors.motivo?.message}>
        <Textarea
          id="ajuste-motivo"
          rows={2}
          aria-invalid={!!errors.motivo}
          {...register('motivo')}
        />
      </Campo>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <SubmitButton pendiente={registrar.isPending}>Registrar ajuste</SubmitButton>
      </div>
    </form>
  );
}
