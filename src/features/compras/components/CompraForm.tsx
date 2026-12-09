import { zodResolver } from '@hookform/resolvers/zod';
import { hoyLima, UNIDAD_INFO } from '@leche/back/contract';
import { Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useProductosActivos } from '@/features/productos/hooks/useProductos';
import { useProveedoresActivos } from '@/features/proveedores/hooks/useProveedores';
import { Campo } from '@/shared/components/Campo';
import { EstadoError, ListaSkeleton } from '@/shared/components/Estados';
import '@/shared/lib/zod';
import { BarraFija } from '@/shared/components/BarraFija';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { formatSoles } from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Textarea } from '@/shared/ui/textarea';
import {
  aPayload,
  type CompraFormValues,
  crearCompraFormSchema,
  itemVacio,
  type ProductoCompra,
  subtotalItem,
} from '../compraFormSchema';
import { useCrearCompra } from '../hooks/useCompras';

type Props = {
  onCreada: (id: number) => void;
  onCancelar: () => void;
  /** Productos y cantidades con los que arranca el formulario (p. ej. lo que falta por pedir). */
  inicial?: { productoId: number; cantidad: string }[];
};

export function CompraForm({ onCreada, onCancelar, inicial }: Props) {
  const productos = useProductosActivos();
  const proveedores = useProveedoresActivos();
  if (productos.isPending || proveedores.isPending) return <ListaSkeleton />;
  if (productos.isError || proveedores.isError) {
    return (
      <EstadoError
        error={productos.error ?? proveedores.error}
        onRetry={() => {
          void productos.refetch();
          void proveedores.refetch();
        }}
      />
    );
  }
  return (
    <Formulario
      productos={productos.data}
      proveedores={proveedores.data}
      onCreada={onCreada}
      onCancelar={onCancelar}
      {...(inicial ? { inicial } : {})}
    />
  );
}

type ProductoOpcion = ProductoCompra & { nombre: string; sku: string };

function Formulario({
  productos,
  proveedores,
  onCreada,
  onCancelar,
  inicial = [],
}: Props & { productos: ProductoOpcion[]; proveedores: { id: number; nombre: string }[] }) {
  const crear = useCrearCompra();
  const hoy = hoyLima();
  const schema = useMemo(() => crearCompraFormSchema(productos, hoy), [productos, hoy]);

  const itemsIniciales = inicial
    .filter((i) => productos.some((p) => p.id === i.productoId))
    .map((i) => ({ ...itemVacio(), productoId: String(i.productoId), cantidad: i.cantidad }));
  if (itemsIniciales.length === 0) itemsIniciales.push(itemVacio());

  const { register, control, handleSubmit, formState } = useForm<CompraFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      proveedorId: '',
      fecha: hoy,
      numeroDocumento: '',
      notas: '',
      items: itemsIniciales,
    },
  });
  const { errors } = formState;
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const items = useWatch({ control, name: 'items' });
  const fecha = useWatch({ control, name: 'fecha' });

  const subtotales = items.map((it) => subtotalItem(it, productos));
  const total = subtotales.reduce<number>((acc, s) => acc + (s ?? 0), 0);

  const onSubmit = handleSubmit(async (values) => {
    const compra = await crear.mutateAsync(aPayload(values, productos));
    onCreada(compra.id);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 pb-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="proveedorId" label="Proveedor" error={errors.proveedorId?.message}>
          <Controller
            control={control}
            name="proveedorId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  ref={field.ref}
                  id="proveedorId"
                  className="w-full"
                  aria-invalid={!!errors.proveedorId}
                >
                  <SelectValue placeholder="Selecciona un proveedor" />
                </SelectTrigger>
                <SelectContent>
                  {proveedores.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Campo>
        <Campo id="fecha" label="Fecha de compra" error={errors.fecha?.message}>
          <Input
            id="fecha"
            type="date"
            max={hoy}
            aria-invalid={!!errors.fecha}
            {...register('fecha')}
          />
        </Campo>
        <Campo
          id="numeroDocumento"
          label="Número de documento (opcional)"
          error={errors.numeroDocumento?.message}
        >
          <Input id="numeroDocumento" autoComplete="off" {...register('numeroDocumento')} />
        </Campo>
        <Campo id="notas" label="Notas (opcional)" error={errors.notas?.message}>
          <Textarea id="notas" rows={1} {...register('notas')} />
        </Campo>
      </div>

      <section aria-labelledby="titulo-items" className="space-y-3">
        <h2 id="titulo-items" className="text-lg font-semibold">
          Productos
        </h2>
        {fields.map((field, i) => (
          <ItemCompra
            key={field.id}
            index={i}
            control={control}
            register={register}
            errors={errors}
            productos={productos}
            fechaCompra={fecha}
            subtotal={subtotales[i] ?? null}
            onQuitar={fields.length > 1 ? () => remove(i) : undefined}
          />
        ))}
        {typeof errors.items?.message === 'string' && (
          <p role="alert" className="text-sm text-destructive">
            {errors.items.message}
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-14 w-full border-dashed text-base"
          onClick={() => append(itemVacio())}
        >
          <Plus aria-hidden /> Agregar producto
        </Button>
      </section>

      <BarraFija className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-semibold">
          Total{' '}
          <span className="tabular-nums" data-testid="total">
            {formatSoles(total)}
          </span>
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onCancelar}>
            Cancelar
          </Button>
          <SubmitButton pendiente={crear.isPending}>Registrar compra</SubmitButton>
        </div>
      </BarraFija>
    </form>
  );
}

type ItemProps = {
  index: number;
  control: ReturnType<typeof useForm<CompraFormValues>>['control'];
  register: ReturnType<typeof useForm<CompraFormValues>>['register'];
  errors: ReturnType<typeof useForm<CompraFormValues>>['formState']['errors'];
  productos: ProductoOpcion[];
  fechaCompra: string;
  subtotal: number | null;
  onQuitar: (() => void) | undefined;
};

function ItemCompra({
  index: i,
  control,
  register,
  errors,
  productos,
  fechaCompra,
  subtotal,
  onQuitar,
}: ItemProps) {
  const productoId = useWatch({ control, name: `items.${i}.productoId` });
  const producto = productos.find((p) => String(p.id) === productoId);
  const info = producto ? UNIDAD_INFO[producto.unidad] : null;
  const e = errors.items?.[i];
  const id = (campo: string) => `item-${i}-${campo}`;

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-medium">Producto {i + 1}</h3>
          {onQuitar && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onQuitar}
              aria-label={`Quitar producto ${i + 1}`}
            >
              <Trash2 aria-hidden />
            </Button>
          )}
        </div>

        <Campo id={id('producto')} label="Producto" error={e?.productoId?.message}>
          <Controller
            control={control}
            name={`items.${i}.productoId`}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  ref={field.ref}
                  id={id('producto')}
                  className="w-full"
                  aria-invalid={!!e?.productoId}
                >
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

        <div className="grid gap-3 sm:grid-cols-2">
          <Campo id={id('cantidad')} label="Cantidad" error={e?.cantidad?.message}>
            <div className="relative">
              <Input
                id={id('cantidad')}
                inputMode={info?.permiteFraccion ? 'decimal' : 'numeric'}
                autoComplete="off"
                className="pr-10"
                aria-invalid={!!e?.cantidad}
                {...register(`items.${i}.cantidad`)}
              />
              {info && (
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                  {info.abrev}
                </span>
              )}
            </div>
          </Campo>
          <Campo
            id={id('costo')}
            label={info ? `Costo por ${info.label.toLowerCase()} (S/)` : 'Costo unitario (S/)'}
            error={e?.costo?.message}
          >
            <Input
              id={id('costo')}
              inputMode="decimal"
              placeholder="0.00"
              autoComplete="off"
              aria-invalid={!!e?.costo}
              {...register(`items.${i}.costo`)}
            />
          </Campo>
          <Campo
            id={id('vencimiento')}
            label={producto?.perecible === false ? 'Vencimiento (opcional)' : 'Vencimiento'}
            error={e?.fechaVencimiento?.message}
          >
            <Input
              id={id('vencimiento')}
              type="date"
              min={fechaCompra}
              aria-invalid={!!e?.fechaVencimiento}
              {...register(`items.${i}.fechaVencimiento`)}
            />
          </Campo>
          <Campo id={id('lote')} label="Código de lote (opcional)" error={e?.codigoLote?.message}>
            <Input
              id={id('lote')}
              placeholder="Automático"
              autoComplete="off"
              {...register(`items.${i}.codigoLote`)}
            />
          </Campo>
        </div>

        <p className="flex justify-between border-t pt-3 text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-semibold tabular-nums" data-testid={`subtotal-${i}`}>
            {subtotal === null ? '—' : formatSoles(subtotal)}
          </span>
        </p>
      </CardContent>
    </Card>
  );
}
