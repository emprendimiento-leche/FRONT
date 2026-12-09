import { METODO_PAGO_LABEL, METODOS_PAGO, type MetodoPago } from '@leche/back/contract';
import { useId } from 'react';
import { formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { centimosDe, type LineaPagoValues, requiereReferencia, vueltoDeLinea } from '../lineaPago';

type Props = {
  value: LineaPagoValues;
  onChange: (v: LineaPagoValues) => void;
  /** Texto del monto cuando el usuario aún no lo editó (valor sugerido). */
  montoMostrado?: string;
  /** Muestra "Recibido"/vuelto (no aplica a devoluciones). */
  conVuelto?: boolean;
  errorMonto?: string | undefined;
  errorReferencia?: string | undefined;
  /** Prefijo de etiquetas cuando hay varias líneas ("Pago 2"). */
  titulo?: string;
};

/** Monto + método en chips grandes + referencia / recibido según el método. */
export function LineaPago({
  value,
  onChange,
  montoMostrado,
  conVuelto = true,
  errorMonto,
  errorReferencia,
  titulo,
}: Props) {
  const uid = useId();
  const monto = montoMostrado ?? value.monto;
  const vueltoCalculado = conVuelto ? vueltoDeLinea(value, centimosDe(monto)) : null;
  const sufijo = titulo ? ` (${titulo})` : '';
  const set = (cambios: Partial<LineaPagoValues>) => onChange({ ...value, monto, ...cambios });

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor={`${uid}-monto`}>Monto (S/){sufijo}</Label>
        <Input
          id={`${uid}-monto`}
          inputMode="decimal"
          autoComplete="off"
          value={monto}
          aria-invalid={!!errorMonto}
          onChange={(e) => set({ monto: e.target.value })}
          className="h-14 text-xl font-semibold tabular-nums md:text-xl"
        />
        {errorMonto && (
          <p role="alert" className="text-sm text-destructive">
            {errorMonto}
          </p>
        )}
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm leading-none font-medium">Método de pago{sufijo}</legend>
        <div className="grid grid-cols-2 gap-2">
          {METODOS_PAGO.map((m: MetodoPago) => (
            <label key={m} className="block">
              <input
                type="radio"
                name={`${uid}-metodo`}
                value={m}
                checked={value.metodo === m}
                onChange={() => set({ metodo: m })}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'flex min-h-14 cursor-pointer items-center justify-center rounded-lg border bg-card px-3 text-base font-medium transition-colors',
                  'peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground',
                  'peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50',
                )}
              >
                {METODO_PAGO_LABEL[m]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {requiereReferencia(value.metodo) && (
        <div className="space-y-1.5">
          <Label htmlFor={`${uid}-ref`}>N.º de operación{sufijo}</Label>
          <Input
            id={`${uid}-ref`}
            maxLength={100}
            autoComplete="off"
            value={value.referencia}
            aria-invalid={!!errorReferencia}
            onChange={(e) => set({ referencia: e.target.value })}
            className="h-12"
          />
          {errorReferencia && (
            <p role="alert" className="text-sm text-destructive">
              {errorReferencia}
            </p>
          )}
        </div>
      )}

      {conVuelto && value.metodo === 'efectivo' && (
        <div className="space-y-1.5">
          <Label htmlFor={`${uid}-recibido`}>Recibido (S/, opcional){sufijo}</Label>
          <Input
            id={`${uid}-recibido`}
            inputMode="decimal"
            autoComplete="off"
            value={value.recibido}
            onChange={(e) => set({ recibido: e.target.value })}
            className="h-12 tabular-nums"
          />
          {vueltoCalculado !== null && (
            <p className="text-lg font-semibold tabular-nums" aria-live="polite">
              Vuelto: <span data-testid="vuelto">{formatSoles(vueltoCalculado)}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
