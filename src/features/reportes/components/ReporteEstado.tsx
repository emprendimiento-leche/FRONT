import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { EstadoError, EstadoVacio } from '@/shared/components/Estados';
import { Skeleton } from '@/shared/ui/skeleton';

/** Carga (skeleton del tamaño del contenido), error con Reintentar y vacío de un reporte. */
export function ReporteEstado<T>({
  query,
  esVacio,
  vacioTitulo,
  vacioDescripcion = 'Prueba con otro período.',
  altoSkeleton = 'h-64',
  children,
}: {
  query: UseQueryResult<T>;
  esVacio?: (datos: T) => boolean;
  vacioTitulo: string;
  vacioDescripcion?: string;
  altoSkeleton?: string;
  children: (datos: T) => ReactNode;
}) {
  if (query.isPending) {
    return (
      <output className="block space-y-3" aria-busy="true" aria-label="Cargando">
        <Skeleton className="h-24 w-full" />
        <Skeleton className={`${altoSkeleton} w-full`} />
      </output>
    );
  }
  if (query.isError) return <EstadoError error={query.error} onRetry={() => query.refetch()} />;
  if (esVacio?.(query.data)) {
    return <EstadoVacio titulo={vacioTitulo} descripcion={vacioDescripcion} />;
  }
  return <>{children(query.data)}</>;
}
