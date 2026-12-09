import { zodResolver } from '@hookform/resolvers/zod';
import { productoCreate, productoUpdate, UNIDADES } from '@leche/back/contract';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCategorias } from '@/features/categorias/hooks/useCategorias';
import '@/shared/lib/zod';
import { esSolesValido, solesToCentimos } from '@/shared/lib/money';
import { UNIDAD_LABEL } from '@/shared/lib/roles';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import type { Producto } from '../api/productos';
import { useActualizarProducto, useCrearProducto } from '../hooks/useProductos';

/** El precio se captura en soles como texto y se convierte a céntimos al enviar. */
export const productoFormSchema = productoCreate.omit({ precioVenta: true }).extend({
  precio: z
    .string()
    .refine(esSolesValido, 'Ingresa un monto en soles válido, con máximo 2 decimales'),
});
export type ProductoFormValues = z.input<typeof productoFormSchema>;

const SIN_CATEGORIA = '__ninguna__';

type Props = { producto?: Producto; onDone: () => void };

export function ProductoForm({ producto, onDone }: Props) {
  const editando = producto !== undefined;
  const crear = useCrearProducto();
  const actualizar = useActualizarProducto();
  const { data: categorias } = useCategorias();

  const form = useForm<ProductoFormValues>({
    // En edición se valida con productoUpdate (no incluye precio); el precio cambia aparte.
    resolver: editando
      ? (zodResolver(productoUpdate) as unknown as Resolver<ProductoFormValues>)
      : zodResolver(productoFormSchema),
    defaultValues: {
      sku: producto?.sku ?? '',
      codigoBarras: producto?.codigoBarras ?? '',
      nombre: producto?.nombre ?? '',
      categoriaId: producto?.categoriaId ?? null,
      unidad: producto?.unidad ?? 'unidad',
      stockMinimo: producto?.stockMinimo ?? 0,
      perecible: producto?.perecible ?? true,
      precio: '',
    },
  });
  const { register, control, handleSubmit, formState } = form;
  const { errors } = formState;

  const onSubmit = handleSubmit(async (values) => {
    const { precio, ...campos } = values;
    if (producto) {
      await actualizar.mutateAsync({ id: producto.id, cambios: campos });
    } else {
      await crear.mutateAsync({ ...campos, precioVenta: solesToCentimos(precio) });
    }
    onDone();
  });

  const opciones = (categorias ?? []).filter((c) => c.activo || c.id === producto?.categoriaId);
  const pendiente = crear.isPending || actualizar.isPending;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Campo id="sku" label="SKU" error={errors.sku?.message}>
        <Input id="sku" autoComplete="off" aria-invalid={!!errors.sku} {...register('sku')} />
      </Campo>
      <Campo id="nombre" label="Nombre" error={errors.nombre?.message}>
        <Input id="nombre" aria-invalid={!!errors.nombre} {...register('nombre')} />
      </Campo>
      <Campo
        id="codigoBarras"
        label="Código de barras (opcional)"
        error={errors.codigoBarras?.message}
      >
        <Input id="codigoBarras" inputMode="numeric" {...register('codigoBarras')} />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="categoriaId" label="Categoría" error={errors.categoriaId?.message}>
          <Controller
            control={control}
            name="categoriaId"
            render={({ field }) => (
              <Select
                value={field.value ? String(field.value) : SIN_CATEGORIA}
                onValueChange={(v) => field.onChange(v === SIN_CATEGORIA ? null : Number(v))}
              >
                <SelectTrigger id="categoriaId" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SIN_CATEGORIA}>Sin categoría</SelectItem>
                  {opciones.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Campo>
        <Campo id="unidad" label="Unidad" error={errors.unidad?.message}>
          <Controller
            control={control}
            name="unidad"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="unidad" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNIDADES.map((u) => (
                    <SelectItem key={u} value={u}>
                      {UNIDAD_LABEL[u]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Campo>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {!editando && (
          <Campo id="precio" label="Precio de venta (S/)" error={errors.precio?.message}>
            <Input
              id="precio"
              inputMode="decimal"
              placeholder="0.00"
              aria-invalid={!!errors.precio}
              {...register('precio')}
            />
          </Campo>
        )}
        <Campo id="stockMinimo" label="Stock mínimo" error={errors.stockMinimo?.message}>
          <Input
            id="stockMinimo"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            aria-invalid={!!errors.stockMinimo}
            {...register('stockMinimo', {
              setValueAs: (v: string) => (v === '' || v == null ? undefined : Number(v)),
            })}
          />
        </Campo>
      </div>

      <Controller
        control={control}
        name="perecible"
        render={({ field }) => (
          <Label htmlFor="perecible" className="min-h-11 cursor-pointer">
            <Checkbox
              id="perecible"
              checked={field.value ?? false}
              onCheckedChange={(v) => field.onChange(v === true)}
            />
            Producto perecible
          </Label>
        )}
      />

      {editando && (
        <p className="text-sm text-muted-foreground">
          El precio se cambia con la acción «Cambiar precio», para conservar el historial.
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pendiente}>
          {pendiente ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear producto'}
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
