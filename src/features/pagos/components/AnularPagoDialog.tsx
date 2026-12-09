import { pagoAnular } from '@leche/back/contract';
import { useState } from 'react';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { enfocarPrimerError } from '@/shared/lib/focus';
import { Button } from '@/shared/ui/button';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { useAnularPago } from '../hooks/usePagos';

type Props = {
  /** Pago a anular; `null` cierra el diálogo. */
  pagoId: number | null;
  onClose: () => void;
};

export function AnularPagoDialog({ pagoId, onClose }: Props) {
  return (
    <ResponsiveModal
      open={pagoId !== null}
      onOpenChange={(o) => !o && onClose()}
      title="Anular pago"
      description="El pago queda en el historial como anulado y el saldo se recalcula."
    >
      {pagoId !== null && <Formulario key={pagoId} pagoId={pagoId} onClose={onClose} />}
    </ResponsiveModal>
  );
}

function Formulario({ pagoId, onClose }: { pagoId: number; onClose: () => void }) {
  const anular = useAnularPago();
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState<string>();

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const formulario = e.currentTarget;
    const r = pagoAnular.safeParse({ motivo });
    if (!r.success) {
      setError(r.error.issues[0]?.message ?? 'Escribe el motivo');
      enfocarPrimerError(formulario);
      return;
    }
    anular.mutate({ id: pagoId, ...r.data }, { onSuccess: onClose });
  };

  return (
    <form onSubmit={enviar} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="motivo-anulacion">Motivo</Label>
        <Textarea
          id="motivo-anulacion"
          rows={3}
          maxLength={300}
          value={motivo}
          aria-invalid={!!error}
          onChange={(e) => {
            setMotivo(e.target.value);
            setError(undefined);
          }}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
        <SubmitButton variant="destructive" pendiente={anular.isPending} textoPendiente="Anulando…">
          Anular pago
        </SubmitButton>
      </div>
    </form>
  );
}
