import { ChevronDown } from 'lucide-react';
import { LineaPago } from '@/features/pagos/components/LineaPago';
import type { LineaPagoValues } from '@/features/pagos/lineaPago';
import { cn } from '@/shared/lib/utils';
import { Card, CardContent } from '@/shared/ui/card';

type Props = {
  abierto: boolean;
  onAbrir: (abierto: boolean) => void;
  values: LineaPagoValues;
  onChange: (v: LineaPagoValues) => void;
  error: string | null;
};

/** Adelanto opcional (p. ej. Yape al pedir), plegado por defecto. */
export function BloqueAdelanto({ abierto, onAbrir, values, onChange, error }: Props) {
  return (
    <Card>
      <CardContent className="space-y-4">
        <button
          type="button"
          aria-expanded={abierto}
          aria-controls="bloque-adelanto"
          onClick={() => onAbrir(!abierto)}
          className="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg text-left text-base font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span>
            Registrar adelanto
            <span className="block text-sm font-normal text-muted-foreground">Opcional</span>
          </span>
          <ChevronDown
            className={cn('size-5 shrink-0 transition-transform', abierto && 'rotate-180')}
            aria-hidden
          />
        </button>
        {abierto && (
          <div id="bloque-adelanto">
            <LineaPago
              value={values}
              onChange={onChange}
              conVuelto={false}
              errorMonto={error ?? undefined}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
