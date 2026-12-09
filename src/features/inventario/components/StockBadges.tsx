import { DIAS_POR_VENCER, diasEntre, hoyLima } from '@leche/back/contract';
import { Badge } from '@/shared/ui/badge';
import type { FilaStock } from '../api/inventario';

/** Alertas de una fila de stock: bajo mínimo, por vencer y vencido. */
export function StockBadges({ fila }: { fila: FilaStock }) {
  const porVencer =
    fila.proximoVencimiento !== null &&
    diasEntre(hoyLima(), fila.proximoVencimiento) <= DIAS_POR_VENCER;
  if (!fila.bajoMinimo && !porVencer && fila.vencido <= 0) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {fila.bajoMinimo && (
        <Badge variant="outline" className="border-destructive/50 text-destructive">
          Bajo mínimo
        </Badge>
      )}
      {porVencer && <Badge variant="secondary">Por vencer</Badge>}
      {fila.vencido > 0 && <Badge variant="destructive">Vencido</Badge>}
    </span>
  );
}
