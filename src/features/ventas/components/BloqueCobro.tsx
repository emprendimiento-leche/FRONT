import { Plus, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { LineaPago } from '@/features/pagos/components/LineaPago';
import { lineaPagoVacia } from '@/features/pagos/lineaPago';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Label } from '@/shared/ui/label';
import { Switch } from '@/shared/ui/switch';
import type { PagoEditable } from '../nuevaVenta';

type Props = {
  pagos: PagoEditable[];
  onPagos: Dispatch<SetStateAction<PagoEditable[]>>;
  /** Monto que se muestra en cada línea (el escrito o el sugerido). */
  mostrados: string[];
  fiado: boolean;
  onFiado: (v: boolean) => void;
  hayCliente: boolean;
};

/** Cobro de la venta inmediata: pago único o dividido en dos, y fiado si hay cliente. */
export function BloqueCobro({ pagos, onPagos, mostrados, fiado, onFiado, hayCliente }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Cobro</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {pagos.map((p, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: las líneas de cobro no tienen id propio y solo se quita la última
          <div key={i} className={cn(i > 0 && 'space-y-3 border-t pt-4')}>
            <LineaPago
              value={p.values}
              montoMostrado={mostrados[i] ?? ''}
              {...(pagos.length > 1 ? { titulo: `Pago ${i + 1}` } : {})}
              onChange={(v) =>
                onPagos((act) =>
                  act.map((x, j) =>
                    j === i
                      ? { values: v, manual: x.manual || v.monto !== (mostrados[i] ?? '') }
                      : x,
                  ),
                )
              }
            />
            {i > 0 && (
              <Button
                type="button"
                variant="ghost"
                className="min-h-11"
                onClick={() => onPagos((act) => act.slice(0, -1))}
              >
                <Trash2 aria-hidden /> Quitar el segundo pago
              </Button>
            )}
          </div>
        ))}
        {pagos.length < 2 && (
          <Button
            type="button"
            variant="outline"
            className="h-12 w-full"
            onClick={() => onPagos((act) => [...act, { values: lineaPagoVacia(), manual: false }])}
          >
            <Plus aria-hidden /> Agregar otro pago
          </Button>
        )}
        {hayCliente && (
          <div className="flex min-h-14 items-center justify-between gap-3 rounded-lg bg-muted px-3">
            <Label htmlFor="fiado" className="text-base">
              Dejar saldo pendiente (fiado)
            </Label>
            <Switch id="fiado" checked={fiado} onCheckedChange={onFiado} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
