import { AlertCircle, Inbox } from 'lucide-react';
import type { ReactNode } from 'react';
import { errorMessage } from '@/shared/api/client';
import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';

export function EstadoVacio({
  titulo,
  descripcion,
  children,
}: {
  titulo: string;
  descripcion?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed bg-card px-6 py-12 text-center">
      <Inbox className="size-8 text-muted-foreground" aria-hidden />
      <p className="font-medium">{titulo}</p>
      {descripcion && <p className="max-w-sm text-sm text-muted-foreground">{descripcion}</p>}
      {children}
    </div>
  );
}

export function EstadoError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-lg border border-destructive/40 bg-card px-6 py-10 text-center"
    >
      <AlertCircle className="size-8 text-destructive" aria-hidden />
      <p className="font-medium">
        No se pudo cargar la información. Revisa tu conexión e intenta de nuevo
      </p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Reintentar
        </Button>
      )}
      <details className="text-sm text-muted-foreground">
        <summary className="cursor-pointer">Ver detalle</summary>
        <p className="mt-1">{errorMessage(error)}</p>
      </details>
    </div>
  );
}

export function ListaSkeleton({ filas = 5 }: { filas?: number }) {
  return (
    <output className="block space-y-2" aria-busy="true" aria-label="Cargando">
      {Array.from({ length: filas }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: filas decorativas sin identidad
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </output>
  );
}
