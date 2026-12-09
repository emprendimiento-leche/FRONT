import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { formatFecha } from '@/shared/lib/dates';
import '@/shared/lib/zod';
import { SubmitButton } from '@/shared/components/SubmitButton';
import {
  centimosToSolesInput,
  esSolesValido,
  formatSoles,
  solesToCentimos,
} from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import type { Producto } from '../api/productos';
import { useCambiarPrecio, usePrecios } from '../hooks/useProductos';

const schema = z.object({
  precio: z
    .string()
    .refine(esSolesValido, 'Ingresa un monto en soles válido, con máximo 2 decimales'),
});

export function PrecioDialog({
  producto,
  onClose,
}: {
  producto: Producto | null;
  onClose: () => void;
}) {
  return (
    <ResponsiveModal
      open={producto !== null}
      onOpenChange={(o) => !o && onClose()}
      title="Cambiar precio"
      description={producto ? `${producto.nombre} (${producto.sku})` : undefined}
    >
      {producto && <Contenido producto={producto} onClose={onClose} />}
    </ResponsiveModal>
  );
}

function Contenido({ producto, onClose }: { producto: Producto; onClose: () => void }) {
  const cambiar = useCambiarPrecio();
  const historial = usePrecios(producto.id, true);
  const { register, handleSubmit, formState } = useForm<z.input<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { precio: centimosToSolesInput(producto.precioVenta) },
  });

  const onSubmit = handleSubmit(async ({ precio }) => {
    await cambiar.mutateAsync({ id: producto.id, precioVenta: solesToCentimos(precio) });
    onClose();
  });

  return (
    <div className="space-y-5">
      <p className="text-sm">
        Precio actual: <strong className="text-base">{formatSoles(producto.precioVenta)}</strong>
      </p>
      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="nuevo-precio">Nuevo precio (S/)</Label>
          <Input
            id="nuevo-precio"
            inputMode="decimal"
            aria-invalid={!!formState.errors.precio}
            {...register('precio')}
          />
          {formState.errors.precio && (
            <p role="alert" className="text-sm text-destructive">
              {formState.errors.precio.message}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <SubmitButton pendiente={cambiar.isPending}>Guardar precio</SubmitButton>
        </div>
      </form>

      <section aria-labelledby="historial-titulo">
        <h3 id="historial-titulo" className="mb-2 text-sm font-semibold">
          Historial de precios
        </h3>
        {historial.isPending ? (
          <ListaSkeleton filas={3} />
        ) : historial.isError ? (
          <EstadoError error={historial.error} onRetry={() => historial.refetch()} />
        ) : historial.data.length === 0 ? (
          <EstadoVacio titulo="Sin cambios de precio registrados" />
        ) : (
          <ul className="max-h-60 divide-y overflow-y-auto rounded-md border">
            {historial.data.map((h) => (
              <li
                key={h.id}
                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 p-3 text-sm"
              >
                <span className="flex items-center gap-1.5 font-medium">
                  {h.precioAnterior === null ? '—' : formatSoles(h.precioAnterior)}
                  <ArrowRight className="size-3.5 text-muted-foreground" aria-label="a" />
                  {formatSoles(h.precioNuevo)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatFecha(h.createdAt)} · {h.usuarioNombre}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
