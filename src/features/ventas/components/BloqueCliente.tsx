import {
  ClienteCombobox,
  type ClienteOpcion,
} from '@/features/clientes/components/ClienteCombobox';
import { Card, CardContent } from '@/shared/ui/card';
import { Label } from '@/shared/ui/label';
import type { ModoEntrega } from '../nuevaVenta';

type Props = {
  modo: ModoEntrega;
  cliente: ClienteOpcion | null;
  onCliente: (c: ClienteOpcion | null) => void;
};

/** Cliente de la venta: opcional en el mostrador, obligatorio si el pedido queda pendiente. */
export function BloqueCliente({ modo, cliente, onCliente }: Props) {
  const ahora = modo === 'ahora';
  const faltaCliente = !ahora && cliente === null;
  return (
    <Card>
      <CardContent>
        <div className="space-y-1.5">
          <Label htmlFor="cliente-venta">
            {ahora ? (
              'Cliente (opcional)'
            ) : (
              <>
                Cliente <span className="font-normal text-destructive">(requerido)</span>
              </>
            )}
          </Label>
          <ClienteCombobox
            id="cliente-venta"
            value={cliente}
            onChange={onCliente}
            invalid={faltaCliente}
          />
          {faltaCliente && (
            <p id="cliente-venta-falta" className="text-sm text-destructive">
              {modo === 'delivery'
                ? 'Elige el cliente: el delivery se guarda a su nombre.'
                : 'Elige el cliente: el pedido queda a su nombre hasta que recoja.'}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
