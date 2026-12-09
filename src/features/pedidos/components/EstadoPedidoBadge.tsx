import { ESTADO_LABEL, type EstadoPedido } from '@leche/back/contract';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/badge';

const CLASE: Record<EstadoPedido, string> = {
  pendiente: 'border-border bg-background text-muted-foreground',
  confirmado: 'bg-secondary text-secondary-foreground',
  preparado: 'bg-secondary text-secondary-foreground',
  enviado: 'bg-primary text-primary-foreground',
  listo_retiro: 'bg-primary text-primary-foreground',
  entregado: 'bg-secondary text-success',
  retirado: 'bg-secondary text-success',
  cancelado: 'border-destructive/50 bg-background text-destructive',
};

export function EstadoPedidoBadge({ estado }: { estado: EstadoPedido }) {
  return <Badge className={cn(CLASE[estado])}>{ESTADO_LABEL[estado]}</Badge>;
}
