import { zodResolver } from '@hookform/resolvers/zod';
import { compraAnular } from '@leche/back/contract';
import { useForm } from 'react-hook-form';
import { Campo } from '@/shared/components/Campo';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import '@/shared/lib/zod';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { Button } from '@/shared/ui/button';
import { Textarea } from '@/shared/ui/textarea';
import { useAnularCompra } from '../hooks/useCompras';

type Valores = { motivo: string };

export function AnularCompraDialog({
  compraId,
  open,
  onOpenChange,
}: {
  compraId: number;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const anular = useAnularCompra(compraId);
  const { register, handleSubmit, formState } = useForm<Valores>({
    resolver: zodResolver(compraAnular),
    defaultValues: { motivo: '' },
  });
  const onSubmit = handleSubmit(async (v) => {
    await anular.mutateAsync(v);
    onOpenChange(false);
  });
  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      title="Anular compra"
      description="Solo se puede anular si ninguno de sus lotes se usó. Se descontará el stock que ingresó."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Campo
          id="motivo"
          label="Motivo (mínimo 5 caracteres)"
          error={formState.errors.motivo?.message}
        >
          <Textarea
            id="motivo"
            rows={3}
            aria-invalid={!!formState.errors.motivo}
            {...register('motivo')}
          />
        </Campo>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <SubmitButton
            variant="destructive"
            pendiente={anular.isPending}
            textoPendiente="Anulando…"
          >
            Anular compra
          </SubmitButton>
        </div>
      </form>
    </ResponsiveModal>
  );
}
