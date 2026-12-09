import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';

export type Columna = { titulo: string; num?: boolean };
export type Fila = { key: string; celdas: ReactNode[] };

/** Tabla de reportes: números alineados a la derecha con `tabular-nums`; scroll solo dentro de la tabla. */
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
    cn('px-3 py-2.5', columnas[i]?.num && 'text-right tabular-nums whitespace-nowrap');
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted/60 text-muted-foreground">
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
        <tbody className="divide-y">
          {filas.map((f) => (
            <tr key={f.key}>
              {f.celdas.map((c, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: columnas fijas
                <td key={i} className={celda(i)}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {pie && (
          <tfoot className="border-t-2 bg-muted/40 font-semibold">
            <tr>
              {pie.map((c, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: columnas fijas
                <td key={i} className={celda(i)}>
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
