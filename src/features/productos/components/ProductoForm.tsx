import { zodResolver } from '@hookform/resolvers/zod';
import { parseCantidad, UNIDAD_INFO, UNIDADES, type Unidad } from '@leche/back/contract';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { useCategorias } from '@/features/categorias/hooks/useCategorias';
import '@/shared/lib/zod';
import { Campo } from '@/shared/components/Campo';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { cantidadATexto } from '@/shared/lib/cantidad';
import { esSolesValido, solesToCentimos } from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import type { Producto } from '../api/productos';
import { useActualizarProducto, useCrearProducto } from '../hooks/useProductos';

const CERO = /^0*(?:[.,]0*)?$/;

/** Stock mínimo en texto (unidad del producto) -> milésimas. Vacío o 0 -> 0; inválido -> null. */
export function stockMinimoAMilesimas(texto: string, unidad: Unidad): number | null {
  const t = texto.trim();
  return CERO.test(t) ? 0 : parseCantidad(t, unidad);
}

/** Precio (soles) y stock mínimo (en la unidad del producto) se capturan como texto. */
// (productoCreate lleva refinamientos y no admite .omit; la API vuelve a validar todo.)
const texto = (max: number) => z.string().trim().min(1, 'Requerido').max(max);
const camposTexto = z.object({
  sku: texto(50),
  codigoBarras: z
    .string()
    .trim()
    .max(50)
    .transform((v) => (v === '' ? null : v))
    .nullish(),
  nombre: texto(200),
  categoriaId: z.number().int().positive().nullish(),
  unidad: z.enum(UNIDADES),
  perecible: z.boolean(),
  stockMinimo: z.string(),
});

function validarStock(v: { stockMinimo: string; unidad: Unidad }, ctx: z.RefinementCtx) {
  if (stockMinimoAMilesimas(v.stockMinimo, v.unidad) === null) {
    ctx.addIssue({
      code: 'custom',
      path: ['stockMinimo'],
      message: UNIDAD_INFO[v.unidad].permiteFraccion
        ? 'Ingresa una cantidad válida, con máximo 3 decimales'
        : 'Esta unidad solo admite cantidades enteras',
    });
  }
}

/** En edición no hay precio (se cambia aparte): el campo existe pero no se valida. */
const productoSchema = (editando: boolean) =>
  camposTexto
    .extend({
      precio: editando
        ? z.string()
        : z
            .string()
            .refine(esSolesValido, 'Ingresa un monto en soles válido, con máximo 2 decimales'),
    })
    .superRefine(validarStock);
export type ProductoFormValues = z.input<ReturnType<typeof productoSchema>>;

const SIN_CATEGORIA = '__ninguna__';

type Props = { producto?: Producto; onDone: () => void };

export function ProductoForm({ producto, onDone }: Props) {
  const editando = producto !== undefined;
  const crear = useCrearProducto();
  const actualizar = useActualizarProducto();
  const { data: categorias } = useCategorias();

  const form = useForm<ProductoFormValues>({
    // En edición no hay precio: se cambia aparte, para conservar el historial.
    resolver: zodResolver(productoSchema(editando)),
    defaultValues: {
      sku: producto?.sku ?? '',
      codigoBarras: producto?.codigoBarras ?? '',
      nombre: producto?.nombre ?? '',
      categoriaId: producto?.categoriaId ?? null,
      unidad: producto?.unidad ?? 'unidad',
      stockMinimo: producto ? cantidadATexto(producto.stockMinimo) : '0',
      perecible: producto?.perecible ?? true,
      precio: '',
    },
  });
  const { register, control, handleSubmit, formState } = form;
  const { errors } = formState;
  const unidad = useWatch({ control, name: 'unidad' });

  const onSubmit = handleSubmit(async (values) => {
    const { precio, stockMinimo: texto, ...campos } = values;
    const stockMinimo = stockMinimoAMilesimas(texto, campos.unidad ?? 'unidad') ?? 0;
    if (producto) {
      await actualizar.mutateAsync({ id: producto.id, cambios: { ...campos, stockMinimo } });
    } else {
      await crear.mutateAsync({ ...campos, stockMinimo, precioVenta: solesToCentimos(precio) });
    }
    onDone();
  });

  const opciones = (categorias ?? []).filter((c) => c.activo || c.id === producto?.categoriaId);
  const pendiente = crear.isPending || actualizar.isPending;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Campo id="sku" label="Código" error={errors.sku?.message}>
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
                <SelectTrigger ref={field.ref} id="categoriaId" className="w-full">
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
                <SelectTrigger ref={field.ref} id="unidad" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNIDADES.map((u) => (
                    <SelectItem key={u} value={u}>
                      {UNIDAD_INFO[u].label}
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
        <Campo
          id="stockMinimo"
          label={`Stock mínimo (${UNIDAD_INFO[unidad ?? 'unidad'].abrev})`}
          error={errors.stockMinimo?.message}
        >
          <Input
            id="stockMinimo"
            inputMode={UNIDAD_INFO[unidad ?? 'unidad'].permiteFraccion ? 'decimal' : 'numeric'}
            aria-invalid={!!errors.stockMinimo}
            {...register('stockMinimo')}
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
        <SubmitButton pendiente={pendiente}>
          {editando ? 'Guardar cambios' : 'Crear producto'}
        </SubmitButton>
      </div>
    </form>
  );
}
