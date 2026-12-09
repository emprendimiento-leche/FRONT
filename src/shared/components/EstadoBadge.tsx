import { Badge } from '@/shared/ui/badge';

export function EstadoBadge({ activo }: { activo: boolean }) {
  return activo ? (
    <Badge variant="secondary" className="text-success">
      Activo
    </Badge>
  ) : (
    <Badge variant="outline" className="text-muted-foreground">
      Inactivo
    </Badge>
  );
}
