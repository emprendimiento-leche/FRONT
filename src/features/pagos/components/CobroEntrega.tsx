import { useId } from 'react';
import { formatSoles } from '@/shared/lib/money';
import { Label } from '@/shared/ui/label';
import { Switch } from '@/shared/ui/switch';
import type { LineaPagoValues } from '../lineaPago';
import { LineaPago } from './LineaPago';

type Props = {
  /** Saldo por cobrar en céntimos. */
  saldo: number;
  activo: boolean;
  onActivo: (v: boolean) => void;
  linea: LineaPagoValues;
  onLinea: (v: LineaPagoValues) => void;
  error: string | null;
};

/** "Cobrar ahora" al entregar: activado por defecto; apagado, el saldo queda por cobrar. */
export function CobroEntrega({ saldo, activo, onActivo, linea, onLinea, error }: Props) {
  const id = useId();
  return (
    <div className="space-y-3 rounded-lg border bg-muted/40 p-3">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <Label htmlFor={id} className="text-base">
          <span>
            Cobrar ahora
            <span className="block text-sm font-normal text-muted-foreground">
              Saldo: {formatSoles(saldo)}
            </span>
          </span>
        </Label>
        <Switch id={id} checked={activo} onCheckedChange={onActivo} />
      </div>
      {activo ? (
        <LineaPago value={linea} onChange={onLinea} errorMonto={error ?? undefined} />
      ) : (
        <p className="text-sm text-muted-foreground">El saldo quedará por cobrar al cliente.</p>
      )}
    </div>
  );
}
