import { zodResolver } from '@hookform/resolvers/zod';
import { formatCantidad, hoyLima, UNIDAD_INFO } from '@leche/back/contract';
import { Plus, Trash2, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import {
  type Control,
  Controller,
  type FieldErrors,
  type UseFormRegister,
  useFieldArray,
  useForm,
  useWatch,
} from 'react-hook-form';
import { ClienteCombobox } from '@/features/clientes/components/ClienteCombobox';
import { useCliente } from '@/features/clientes/hooks/useClientes';
import { useStock } from '@/features/inventario/hooks/useInventario';
import { useProductosActivos } from '@/features/productos/hooks/useProductos';
import { Campo } from '@/shared/components/Campo';
import { EstadoError, ListaSkeleton } from '@/shared/components/Estados';
import '@/shared/lib/zod';
import { BarraFija } from '@/shared/components/BarraFija';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { centimosToSolesInput, formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Checkbox } from '@/shared/ui/checkbox';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Textarea } from '@/shared/ui/textarea';
import type { PedidoDetalle } from '../api/pedidos';
import { useActualizarPedido, useCrearPedido } from '../hooks/usePedidos';
import {
  aPayload,
  calcularTotales,
  crearPedidoFormSchema,
  itemPedidoVacio,
  OTRA_DIRECCION,
  type PedidoFormValues,
  type ProductoPedido,
  subtotalLinea,
} from '../pedidoFormSchema';

type Props = {
  /** Si se pasa, edita ese pedido (pendiente); si no, crea uno nuevo. */
  pedido?: PedidoDetalle;
  onGuardado: (id: number) => void;
  onCancelar: () => void;
};

export function PedidoForm(props: Props) {
  const productos = useProductosActivos();
  if (productos.isPending) return <ListaSkeleton />;
  if (productos.isError) {
    return <EstadoError error={productos.error} onRetry={() => void productos.refetch()} />;
  }
  return <Formulario {...props} productos={productos.data} />;
}

type ProductoOpcion = ProductoPedido & { nombre: string };

function valoresIniciales(pedido: PedidoDetalle | undefined): PedidoFormValues {
  if (!pedido) {
    return {
      tipoEntrega: 'despacho',
      cliente: null,
      direccionSel: '',
      direccionTexto: '',
      guardarDireccion: false,
      costoEnvio: '',
      fechaCompromiso: '',
      items: [itemPedidoVacio()],
      descuento: '',
      notas: '',
    };
  }
  const despacho = pedido.tipoEntrega === 'despacho';
  return {
    tipoEntrega: despacho ? 'despacho' : 'retiro',
    cliente: {
      id: pedido.clienteId ?? 0,
      nombre: pedido.clienteNombre ?? '',
      telefono: pedido.clienteTelefono ?? null,
      distrito: null,
    },
    direccionSel: despacho ? OTRA_DIRECCION : '',
    direccionTexto: despacho ? (pedido.direccionEntrega ?? '') : '',
    guardarDireccion: false,
    costoEnvio: pedido.costoEnvio > 0 ? centimosToSolesInput(pedido.costoEnvio) : '',
    fechaCompromiso: pedido.fechaCompromiso ?? '',
    items: pedido.items.map((i) => ({
      productoId: String(i.productoId),
      cantidad: String(i.cantidad / 1000),
    })),
    descuento: pedido.descuento > 0 ? centimosToSolesInput(pedido.descuento) : '',
    notas: pedido.notas ?? '',
  };
}

const TIPOS = [
  { value: 'despacho', label: 'Despacho' },
  { value: 'retiro', label: 'Retiro' },
] as const;

function Formulario({
  pedido,
  productos,
  onGuardado,
  onCancelar,
}: Props & { productos: ProductoOpcion[] }) {
  const crear = useCrearPedido();
  const actualizar = useActualizarPedido(pedido?.id ?? 0);
  const hoy = hoyLima();
  const schema = useMemo(() => crearPedidoFormSchema(productos, hoy), [productos, hoy]);
  const stock = useStock();

  const { register, control, handleSubmit, formState, setValue } = useForm<PedidoFormValues>({
    resolver: zodResolver(schema),
    defaultValues: valoresIniciales(pedido),
  });
  const { errors } = formState;
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const valores = useWatch({ control }) as PedidoFormValues;
  const tipo = valores.tipoEntrega;
  const totales = calcularTotales(valores, productos);
  const despacho = tipo === 'despacho';

  const cliente = useCliente(valores.cliente?.id || null);
  const direcciones = cliente.data?.direcciones ?? [];
  // Preselecciona la principal cuando se conocen las direcciones del cliente.
  useEffect(() => {
    if (!cliente.data || valores.direccionSel !== '') return;
    const p = cliente.data.direcciones.find((d) => d.principal) ?? cliente.data.direcciones[0];
    setValue('direccionSel', p ? String(p.id) : OTRA_DIRECCION);
  }, [cliente.data, valores.direccionSel, setValue]);

  const disponibles = useMemo(
    () => new Map((stock.data ?? []).map((f) => [f.productoId, f.disponible])),
    [stock.data],
  );

  const guardando = crear.isPending || actualizar.isPending;
  const onSubmit = handleSubmit(async (values) => {
    const payload = aPayload(values, productos);
    const guardado = pedido
      ? await actualizar.mutateAsync(payload)
      : await crear.mutateAsync(payload);
    onGuardado(guardado.id);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 pb-4">
      <div className="space-y-1.5">
        <span id="tipo-entrega-label" className="text-sm font-medium">
          Tipo de entrega
        </span>
        <Controller
          control={control}
          name="tipoEntrega"
          render={({ field }) => (
            <fieldset
              aria-labelledby="tipo-entrega-label"
              className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:w-80"
            >
              {TIPOS.map((t) => (
                <label
                  key={t.value}
                  className={cn(
                    'flex min-h-11 cursor-pointer items-center justify-center rounded-md px-4 text-sm font-medium text-muted-foreground transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
                    field.value === t.value && 'bg-background text-foreground shadow-sm',
                  )}
                >
                  <input
                    type="radio"
                    name="tipoEntrega"
                    value={t.value}
                    checked={field.value === t.value}
                    onChange={() => field.onChange(t.value)}
                    className="sr-only"
                  />
                  {t.label}
                </label>
              ))}
            </fieldset>
          )}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="cliente" label="Cliente" error={errors.cliente?.message}>
          <Controller
            control={control}
            name="cliente"
            render={({ field }) => (
              <ClienteCombobox
                id="cliente"
                value={field.value}
                invalid={!!errors.cliente}
                onChange={(c) => {
                  field.onChange(c);
                  setValue('direccionSel', '');
                  setValue('direccionTexto', '');
                }}
              />
            )}
          />
        </Campo>
        <Campo
          id="fechaCompromiso"
          label="Fecha de compromiso (opcional)"
          error={errors.fechaCompromiso?.message}
        >
          <Input
            id="fechaCompromiso"
            type="date"
            min={hoy}
            aria-invalid={!!errors.fechaCompromiso}
            {...register('fechaCompromiso')}
          />
        </Campo>
      </div>

      {despacho && (
        <section aria-labelledby="titulo-entrega" className="space-y-4">
          <h2 id="titulo-entrega" className="text-lg font-semibold">
            Entrega
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo
              id="direccionSel"
              label="Dirección de entrega"
              error={errors.direccionSel?.message}
            >
              <Controller
                control={control}
                name="direccionSel"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      ref={field.ref}
                      id="direccionSel"
                      className="w-full"
                      aria-invalid={!!errors.direccionSel}
                    >
                      <SelectValue placeholder="Selecciona una dirección" />
                    </SelectTrigger>
                    <SelectContent>
                      {direcciones.map((d) => (
                        <SelectItem key={d.id} value={String(d.id)}>
                          {d.direccion}
                          {d.distrito ? `, ${d.distrito}` : ''}
                          {d.principal ? ' (principal)' : ''}
                        </SelectItem>
                      ))}
                      <SelectItem value={OTRA_DIRECCION}>Otra dirección</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </Campo>
            <Campo id="costoEnvio" label="Costo de envío (S/)" error={errors.costoEnvio?.message}>
              <Input
                id="costoEnvio"
                inputMode="decimal"
                placeholder="0.00"
                autoComplete="off"
                aria-invalid={!!errors.costoEnvio}
                {...register('costoEnvio')}
              />
            </Campo>
          </div>
          {valores.direccionSel === OTRA_DIRECCION && (
            <div className="space-y-3">
              <Campo id="direccionTexto" label="Dirección" error={errors.direccionTexto?.message}>
                <Input
                  id="direccionTexto"
                  autoComplete="off"
                  aria-invalid={!!errors.direccionTexto}
                  {...register('direccionTexto')}
                />
              </Campo>
              <Controller
                control={control}
                name="guardarDireccion"
                render={({ field }) => (
                  <div className="flex min-h-11 items-center gap-3">
                    <Checkbox
                      id="guardarDireccion"
                      checked={field.value}
                      onCheckedChange={(c) => field.onChange(c === true)}
                    />
                    <Label htmlFor="guardarDireccion">Guardar en el cliente</Label>
                  </div>
                )}
              />
            </div>
          )}
        </section>
      )}

      <section aria-labelledby="titulo-items" className="space-y-3">
        <h2 id="titulo-items" className="text-lg font-semibold">
          Productos
        </h2>
        {fields.map((field, i) => (
          <ItemPedido
            key={field.id}
            index={i}
            control={control}
            register={register}
            errors={errors}
            productos={productos}
            disponibles={disponibles}
            subtotal={subtotalLinea(valores.items[i] ?? itemPedidoVacio(), productos)}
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
          onClick={() => append(itemPedidoVacio())}
        >
          <Plus aria-hidden /> Agregar producto
        </Button>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="descuento" label="Descuento general (S/)" error={errors.descuento?.message}>
          <Input
            id="descuento"
            inputMode="decimal"
            placeholder="0.00"
            autoComplete="off"
            aria-invalid={!!errors.descuento}
            {...register('descuento')}
          />
        </Campo>
        <Campo id="notas" label="Notas (opcional)" error={errors.notas?.message}>
          <Textarea id="notas" rows={2} {...register('notas')} />
        </Campo>
      </div>

      <BarraFija className="space-y-2">
        <dl className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
          <div className="flex gap-1">
            <dt>Subtotal</dt>
            <dd data-testid="subtotal">{formatSoles(totales.subtotal)}</dd>
          </div>
          <div className="flex gap-1">
            <dt>Descuento</dt>
            <dd data-testid="descuento-total">−{formatSoles(totales.descuento)}</dd>
          </div>
          {despacho && (
            <div className="flex gap-1">
              <dt>Envío</dt>
              <dd data-testid="envio-total">{formatSoles(totales.envio)}</dd>
            </div>
          )}
        </dl>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-lg font-semibold">
            Total{' '}
            <span className="tabular-nums" data-testid="total">
              {formatSoles(totales.total)}
            </span>
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onCancelar}>
              Cancelar
            </Button>
            <SubmitButton pendiente={guardando}>
              {pedido ? 'Guardar cambios' : 'Registrar pedido'}
            </SubmitButton>
          </div>
        </div>
      </BarraFija>
    </form>
  );
}

type ItemProps = {
  index: number;
  control: Control<PedidoFormValues>;
  register: UseFormRegister<PedidoFormValues>;
  errors: FieldErrors<PedidoFormValues>;
  productos: ProductoOpcion[];
  disponibles: Map<number, number>;
  subtotal: number | null;
  onQuitar: (() => void) | undefined;
};

function ItemPedido({
  index: i,
  control,
  register,
  errors,
  productos,
  disponibles,
  subtotal,
  onQuitar,
}: ItemProps) {
  const productoId = useWatch({ control, name: `items.${i}.productoId` });
  const cantidadTexto = useWatch({ control, name: `items.${i}.cantidad` });
  const producto = productos.find((p) => String(p.id) === productoId);
  const info = producto ? UNIDAD_INFO[producto.unidad] : null;
  const e = errors.items?.[i];
  const id = (campo: string) => `item-${i}-${campo}`;

  const disponible = producto ? disponibles.get(producto.id) : undefined;
  const pedida = producto ? Number(cantidadTexto.replace(',', '.')) * 1000 : 0;
  const excede = disponible !== undefined && Number.isFinite(pedida) && pedida > disponible;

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

        <div className="grid grid-cols-2 gap-3">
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
          <Campo id={id('precio')} label="Precio vigente" error={undefined}>
            <Input
              id={id('precio')}
              readOnly
              tabIndex={-1}
              value={producto ? formatSoles(producto.precioVenta) : '—'}
              className="bg-muted tabular-nums"
            />
          </Campo>
        </div>

        {producto && disponible !== undefined && (
          <p
            role={excede ? 'status' : undefined}
            className={cn(
              'flex items-center gap-1.5 text-sm',
              excede ? 'font-medium text-destructive' : 'text-muted-foreground',
            )}
          >
            {excede && <TriangleAlert className="size-4 shrink-0" aria-hidden />}
            Disponible: {formatCantidad(disponible, producto.unidad)}
            {excede && ' · pides más de lo que hay'}
          </p>
        )}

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
