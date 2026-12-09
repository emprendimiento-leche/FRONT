import type { EstadoCompra } from '@leche/back/contract';
import { Badge } from '@/shared/ui/badge';

export function EstadoCompraBadge({ estado }: { estado: EstadoCompra }) {
  return estado === 'anulada' ? (
    <Badge variant="outline" className="border-destructive/50 text-destructive">
      Anulada
    </Badge>
  ) : (
    <Badge variant="secondary" className="text-success">
      Registrada
    </Badge>
  );
}
