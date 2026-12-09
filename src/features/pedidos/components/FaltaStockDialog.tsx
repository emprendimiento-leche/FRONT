import { formatCantidad, type Unidad } from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { codificarPedir } from '@/features/compras/prefill';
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

/** Lo que falta de cada producto, en milésimas, para pre-llenar la compra. */
const faltantes = (detalles: DetalleStock[]) =>
  detalles.map((d) => ({ productoId: d.productoId, cantidad: d.solicitado - d.disponible }));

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
            No hay stock para entregar: registra la compra primero.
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
          <Button variant="outline" onClick={onClose}>
            Entendido
          </Button>
          <SoloRol roles={['admin', 'bodega']}>
            <Button asChild onClick={onClose}>
              <Link
                to="/compras/nueva"
                search={{ pedir: codificarPedir(faltantes(detalles ?? [])) }}
              >
                Registrar compra
              </Link>
            </Button>
          </SoloRol>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
