import { zodResolver } from '@hookform/resolvers/zod';
import { formatCantidad, mermaCreate, parseCantidad, UNIDAD_INFO } from '@leche/back/contract';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { errorCantidad } from '@/features/compras/compraFormSchema';
import { Campo } from '@/shared/components/Campo';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import '@/shared/lib/zod';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import type { Lote } from '../api/inventario';
import { useRegistrarMerma } from '../hooks/useInventario';

type Valores = { cantidad: string; motivo: string };

export function MermaDialog({ lote, onClose }: { lote: Lote | null; onClose: () => void }) {
  return (
    <ResponsiveModal
      open={lote !== null}
      onOpenChange={(o) => !o && onClose()}
      title="Registrar merma"
      description={
        lote
          ? `Para producto dañado, vencido o perdido. ${lote.productoNombre} · lote ${lote.codigoLote} · disponible ${formatCantidad(lote.cantidadActual, lote.unidad)}`
          : undefined
      }
    >
      {lote && <MermaForm key={lote.id} lote={lote} onDone={onClose} />}
    </ResponsiveModal>
  );
}

function MermaForm({ lote, onDone }: { lote: Lote; onDone: () => void }) {
  const registrar = useRegistrarMerma();
  const schema = useMemo(
    () =>
      z.object({ cantidad: z.string(), motivo: mermaCreate.shape.motivo }).superRefine((v, ctx) => {
        const msg = errorCantidad(v.cantidad, lote.unidad);
        if (msg) return ctx.addIssue({ code: 'custom', path: ['cantidad'], message: msg });
        const cantidad = parseCantidad(v.cantidad, lote.unidad) ?? 0;
        if (cantidad > lote.cantidadActual) {
          ctx.addIssue({
            code: 'custom',
            path: ['cantidad'],
            message: `No puede superar lo disponible (${formatCantidad(lote.cantidadActual, lote.unidad)})`,
          });
        }
      }),
    [lote],
  );
  const { register, handleSubmit, formState } = useForm<Valores>({
    resolver: zodResolver(schema),
    defaultValues: { cantidad: '', motivo: '' },
  });
  const { errors } = formState;
  const onSubmit = handleSubmit(async (v) => {
    await registrar.mutateAsync({
      loteId: lote.id,
      cantidad: parseCantidad(v.cantidad, lote.unidad) ?? 0,
      motivo: v.motivo,
    });
    onDone();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Campo
        id="merma-cantidad"
        label={`Cantidad (${UNIDAD_INFO[lote.unidad].abrev})`}
        error={errors.cantidad?.message}
      >
        <Input
          id="merma-cantidad"
          inputMode={lote.unidad === 'litro' ? 'decimal' : 'numeric'}
          autoComplete="off"
          aria-invalid={!!errors.cantidad}
          {...register('cantidad')}
        />
      </Campo>
      <Campo id="merma-motivo" label="Motivo" error={errors.motivo?.message}>
        <Textarea
          id="merma-motivo"
          rows={2}
          aria-invalid={!!errors.motivo}
          {...register('motivo')}
        />
      </Campo>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <SubmitButton pendiente={registrar.isPending}>Registrar merma</SubmitButton>
      </div>
    </form>
  );
}
