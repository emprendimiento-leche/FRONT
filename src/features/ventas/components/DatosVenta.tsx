import { hoyLima } from '@leche/back/contract';
import { Card, CardContent } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import type { EntregaDelivery } from '../hooks/useEntregaDelivery';
import type { ModoEntrega } from '../nuevaVenta';
import { BloqueDelivery } from './BloqueDelivery';

type Props = {
  modo: ModoEntrega;
  fechaCompromiso: string;
  onFecha: (v: string) => void;
  entrega: EntregaDelivery;
  descuento: string;
  onDescuento: (v: string) => void;
  descuentoInvalido: boolean;
  notas: string;
  onNotas: (v: string) => void;
};

/** Datos comunes de la venta; los campos que no aplican al modo se ocultan. */
export function DatosVenta(p: Props) {
  const ahora = p.modo === 'ahora';
  return (
    <Card>
      <CardContent className="space-y-3">
        {!ahora && (
          <div className="space-y-1.5">
            <Label htmlFor="fecha-compromiso">Fecha de compromiso (opcional)</Label>
            <Input
              id="fecha-compromiso"
              type="date"
              min={hoyLima()}
              value={p.fechaCompromiso}
              onChange={(e) => p.onFecha(e.target.value)}
              className="h-12"
            />
          </div>
        )}
        {p.modo === 'delivery' && <BloqueDelivery entrega={p.entrega} />}
        <div className="space-y-1.5">
          <Label htmlFor="descuento-venta">Descuento (S/, opcional)</Label>
          <Input
            id="descuento-venta"
            inputMode="decimal"
            autoComplete="off"
            value={p.descuento}
            aria-invalid={p.descuentoInvalido}
            onChange={(e) => p.onDescuento(e.target.value)}
            className="h-12 tabular-nums"
          />
          {p.descuentoInvalido && (
            <p role="alert" className="text-sm text-destructive">
              Ingresa un monto válido, con máximo 2 decimales
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="notas-venta">Notas (opcional)</Label>
          <Textarea
            id="notas-venta"
            rows={2}
            maxLength={1000}
            value={p.notas}
            onChange={(e) => p.onNotas(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
