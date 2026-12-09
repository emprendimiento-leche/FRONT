import { formatSoles } from '@/shared/lib/money';
import { Badge } from '@/shared/ui/badge';

/** "Debe S/ X" cuando el cliente tiene saldo pendiente; nada si no debe. */
export function SaldoBadge({ saldo }: { saldo: number }) {
  if (saldo <= 0) return null;
  return (
    <Badge className="border-destructive/50 bg-background tabular-nums text-destructive">
      Debe {formatSoles(saldo)}
    </Badge>
  );
}
