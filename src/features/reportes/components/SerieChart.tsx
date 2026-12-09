import type { Agrupacion } from '@leche/back/contract';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatSoles } from '@/shared/lib/money';
import { useMediaQuery } from '@/shared/lib/useMediaQuery';
import { etiquetaPeriodo } from '../lib/etiquetas';

export type PuntoSerie = {
  desde: string;
  hasta: string;
  /** Serie principal (barras), en céntimos. */
  valor: number;
  /** Serie secundaria (línea, misma unidad y mismo eje), en céntimos. */
  valor2?: number;
  /** Texto extra del tooltip, p. ej. "3 pedidos". */
  detalle?: string;
};

const compacto = (centimos: number) =>
  (centimos / 100).toLocaleString('es-PE', { notation: 'compact', maximumFractionDigits: 1 });

/**
 * Barras (serie principal) y, opcionalmente, una línea (serie secundaria) sobre un solo eje.
 * Colores de tokens `--viz-*`. Es una imagen para lectores de pantalla: la tabla de la página
 * es su equivalente textual.
 */
export function SerieChart({
  puntos,
  agrupar,
  nombre,
  nombre2,
  ariaLabel,
}: {
  puntos: PuntoSerie[];
  agrupar: Agrupacion;
  nombre: string;
  nombre2?: string;
  ariaLabel: string;
}) {
  const movil = !useMediaQuery('(min-width: 640px)');
  const datos = puntos.map((p) => ({
    ...p,
    etiqueta: etiquetaPeriodo(p, agrupar, true),
    largo: etiquetaPeriodo(p, agrupar),
  }));
  const conLinea = nombre2 !== undefined;

  return (
    <div>
      <p className="mb-1 text-xs text-muted-foreground">Montos en soles (S/)</p>
      {conLinea && (
        <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Leyenda">
          <li className="flex items-center gap-2">
            <span className="size-3 rounded-sm bg-viz-1" aria-hidden />
            {nombre}
          </li>
          <li className="flex items-center gap-2">
            <span className="flex items-center" aria-hidden>
              <span className="h-0.5 w-4 bg-viz-2" />
              <span className="-ml-2.5 size-2.5 rounded-full bg-viz-2 ring-2 ring-card" />
            </span>
            {nombre2}
          </li>
        </ul>
      )}
      <div
        role="img"
        aria-label={ariaLabel}
        className="h-64 w-full min-w-0 overflow-hidden sm:h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={datos} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="etiqueta"
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
              interval="preserveStartEnd"
              minTickGap={movil ? 28 : 16}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={movil ? 36 : 48}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
              tickCount={movil ? 4 : 6}
              tickFormatter={compacto}
            />
            <Tooltip
              cursor={{ fill: 'var(--muted)' }}
              content={({ active, payload }) => {
                const p = active ? payload?.[0]?.payload : undefined;
                if (!p) return null;
                return (
                  <div className="rounded-md border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
                    <p className="font-medium">{p.largo}</p>
                    <p className="flex items-center gap-2 tabular-nums">
                      <span className="size-2.5 rounded-sm bg-viz-1" aria-hidden />
                      {nombre}: {formatSoles(p.valor)}
                    </p>
                    {conLinea && p.valor2 !== undefined && (
                      <p className="flex items-center gap-2 tabular-nums">
                        <span className="size-2.5 rounded-full bg-viz-2" aria-hidden />
                        {nombre2}: {formatSoles(p.valor2)}
                      </p>
                    )}
                    {p.detalle && <p className="text-muted-foreground">{p.detalle}</p>}
                  </div>
                );
              }}
            />
            <Bar
              dataKey="valor"
              name={nombre}
              fill="var(--viz-1)"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
              isAnimationActive={false}
            />
            {conLinea && (
              <Line
                dataKey="valor2"
                name={nombre2}
                type="monotone"
                stroke="var(--viz-2)"
                strokeWidth={2}
                dot={
                  datos.length <= 31
                    ? { r: 4, fill: 'var(--viz-2)', stroke: 'var(--card)', strokeWidth: 2 }
                    : false
                }
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
