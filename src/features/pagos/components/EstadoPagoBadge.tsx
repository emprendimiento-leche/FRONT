import type { EstadoPago } from '@leche/back/contract';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/badge';

export const ESTADO_PAGO_LABEL: Record<EstadoPago, string> = {
  pendiente: 'Pendiente',
  parcial: 'Parcial',
  pagado: 'Pagado',
};

const CLASE: Record<EstadoPago, string> = {
  pendiente: 'border-destructive/50 bg-background text-destructive',
  parcial: 'border-border bg-accent text-accent-foreground',
  pagado: 'bg-secondary text-success',
};

export function EstadoPagoBadge({ estado, className }: { estado: string; className?: string }) {
  const e = estado as EstadoPago;
  return <Badge className={cn(CLASE[e], className)}>{ESTADO_PAGO_LABEL[e] ?? estado}</Badge>;
}
