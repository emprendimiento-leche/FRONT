import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { variacion } from '../lib/variacion';

/** Variación frente al período anterior: icono + texto (no depende solo del color). */
export function Variacion({
  actual,
  anterior,
  corto = false,
  className,
}: {
  actual: number;
  anterior: number;
  /** Sin "vs. período anterior" (para tablas donde el contexto ya está en el encabezado). */
  corto?: boolean;
  className?: string;
}) {
  const v = variacion(actual, anterior);
  const Icono =
    v.tipo === 'sube' || v.tipo === 'nuevo' ? ArrowUp : v.tipo === 'baja' ? ArrowDown : Minus;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-sm tabular-nums',
        v.tipo === 'sube' || v.tipo === 'nuevo'
          ? 'text-success'
          : v.tipo === 'baja'
            ? 'text-destructive'
            : 'text-muted-foreground',
        className,
      )}
    >
      <Icono className="size-4 shrink-0" aria-hidden />
      {corto ? v.texto.replace(' vs. período anterior', '') : v.texto}
    </span>
  );
}
