import { formatSoles } from '@/shared/lib/money';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

/** Costo y margen (solo admin): la API los omite para otros roles o sin lotes asignados. */
type Props = {
  pedido: {
    subtotal: number;
    descuento: number;
    // La API los omite fuera del rol admin; su tipo inferido es impreciso, se valida en ejecución.
    costo?: unknown;
    margen?: unknown;
  };
};

export function MargenCard({ pedido: p }: Props) {
  if (typeof p.costo !== 'number' || typeof p.margen !== 'number') return null;
  const venta = p.subtotal - p.descuento;
  const porcentaje = venta > 0 ? (p.margen / venta) * 100 : null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Margen</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="space-y-1 text-sm tabular-nums">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Venta de productos</dt>
            <dd>{formatSoles(venta)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Costo</dt>
            <dd>{formatSoles(p.costo)}</dd>
          </div>
          <div className="flex justify-between pt-1 text-base font-semibold">
            <dt>Margen</dt>
            <dd>
              {formatSoles(p.margen)}
              {porcentaje !== null && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({porcentaje.toLocaleString('es-PE', { maximumFractionDigits: 1 })} %)
                </span>
              )}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
