import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';

export type Columna = { titulo: string; num?: boolean };
export type Fila = { key: string; celdas: ReactNode[] };

/**
 * Tabla de reportes: números alineados a la derecha con `tabular-nums`. En móvil (<sm) cada
 * fila se muestra como tarjeta (primera columna de título, el resto como "etiqueta: valor")
 * para no depender de un scroll horizontal; el scroll queda como respaldo en pantallas anchas.
 */
export function Tabla({
  caption,
  columnas,
  filas,
  pie,
}: {
  caption: string;
  columnas: Columna[];
  filas: Fila[];
  pie?: ReactNode[];
}) {
  const celda = (i: number) =>
    cn(
      'px-3 py-2.5',
      columnas[i]?.num && 'text-right tabular-nums whitespace-nowrap',
      'max-sm:flex max-sm:items-baseline max-sm:justify-between max-sm:gap-3 max-sm:px-0 max-sm:py-1 max-sm:text-right',
      i === 0
        ? 'max-sm:justify-start max-sm:text-left max-sm:font-semibold'
        : 'before:text-left before:font-normal before:text-muted-foreground before:content-[attr(data-label)] sm:before:content-none',
    );
  const bloque = 'max-sm:block';
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <table className={cn('w-full text-sm', bloque)}>
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted/60 text-muted-foreground max-sm:hidden">
          <tr>
            {columnas.map((c) => (
              <th
                key={c.titulo}
                scope="col"
                className={cn('px-3 py-2 font-medium', c.num ? 'text-right' : 'text-left')}
              >
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={cn('divide-y', bloque)}>
          {filas.map((f) => (
            <tr key={f.key} className="max-sm:block max-sm:px-3 max-sm:py-2.5">
              {f.celdas.map((c, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: columnas fijas
                <td key={i} data-label={columnas[i]?.titulo} className={celda(i)}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {pie && (
          <tfoot className={cn('border-t-2 bg-muted/40 font-semibold', bloque)}>
            <tr className="max-sm:block max-sm:px-3 max-sm:py-2.5">
              {pie.map((c, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: columnas fijas
                <td key={i} data-label={columnas[i]?.titulo} className={celda(i)}>
                  {c}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
