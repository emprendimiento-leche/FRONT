import { formatCantidad, type Unidad } from '@leche/back/contract';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';

/** Detalle de `STOCK_INSUFICIENTE`: cantidades en milésimas, con su unidad. */
export type DetalleStock = {
  productoId: number;
  nombre: string;
  solicitado: number;
  disponible: number;
  unidad: Unidad;
};

/** Se abre mientras `detalles` no sea `null`. */
export function FaltaStockDialog({
  detalles,
  onClose,
}: {
  detalles: DetalleStock[] | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={detalles !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Stock insuficiente</DialogTitle>
          <DialogDescription>
            No hay stock disponible para estos productos. Reduce la cantidad o ingresa mercadería.
          </DialogDescription>
        </DialogHeader>
        <ul className="space-y-2 text-sm">
          {(detalles ?? []).map((d) => (
            <li key={d.productoId} className="rounded-md border p-3">
              <p className="font-medium">{d.nombre}</p>
              <p className="text-muted-foreground tabular-nums">
                Pedido: {formatCantidad(d.solicitado, d.unidad)} · Disponible:{' '}
                {formatCantidad(d.disponible, d.unidad)}
              </p>
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button onClick={onClose}>Entendido</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
