import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMediaQuery } from '@/shared/lib/useMediaQuery';
import { useSerieProductos } from '../hooks/useReportes';
import {
  ariaLabelSerie,
  armarDatosSemanales,
  type DatosSemanales,
  lineasTooltip,
  rangoGrafico,
} from '../lib/serieProductos';
import { DescargarCsv } from './DescargarCsv';
import { ReporteEstado } from './ReporteEstado';
import { Seccion } from './Seccion';
import { Tabla } from './Tabla';

const compacto = (n: number) =>
  n.toLocaleString('es-PE', { notation: 'compact', maximumFractionDigits: 1 });

const formatNumero = (n: number) => n.toLocaleString('es-PE', { maximumFractionDigits: 3 });

/**
 * Cantidad vendida por producto, semana a semana, en capas apiladas. Cada capa usa su propia
 * unidad (L, u), por eso no hay total. Siempre agrupa por semana, sea cual sea el selector.
 */
export function ProductosSemanaChart({ desde, hasta }: { desde: string; hasta: string }) {
  const rango = rangoGrafico({ desde, hasta });
  const query = useSerieProductos({ desde: rango.desde, hasta: rango.hasta, agrupar: 'semana' });
  const nota = 'Cantidades apiladas por producto; cada capa usa su propia unidad.';

  return (
    <ReporteEstado
      query={query}
      esVacio={(d) => armarDatosSemanales(d).vacio}
      vacioTitulo="Sin ventas en estas semanas"
      vacioDescripcion={rango.ultimas8 ? 'Últimas 8 semanas.' : 'Prueba con otro período.'}
      altoSkeleton="h-64"
    >
      {(api) => {
        const datos = armarDatosSemanales(api);
        return (
          <Seccion
            titulo="Cantidad vendida por semana"
            accion={
              <DescargarCsv
                nombre={`cantidad-por-semana-${rango.desde}-${rango.hasta}`}
                encabezados={['Semana (desde)', ...datos.productos.map((p) => p.leyenda)]}
                filas={datos.filas.map((f) => [
                  f.desde,
                  ...datos.productos.map((p) => f[p.clave] ?? 0),
                ])}
              />
            }
          >
            <p className="-mt-1 text-sm text-muted-foreground">
              {nota}
              {rango.ultimas8 && ' Últimas 8 semanas.'}
            </p>
            <Grafico
              datos={datos}
              ariaLabel={ariaLabelSerie(datos, 'Cada capa usa su propia unidad.')}
            />
            {datos.productos.length > datos.capas.length && (
              <p className="text-xs text-muted-foreground">
                El gráfico muestra {datos.capas.length} productos; la tabla incluye todos.
              </p>
            )}
            <Tabla
              caption="Cantidad vendida por producto en cada semana"
              columnas={[
                { titulo: 'Semana' },
                ...datos.productos.map((p) => ({ titulo: p.leyenda, num: true })),
              ]}
              filas={datos.filas.map((f) => ({
                key: f.desde,
                celdas: [
                  f.largo,
                  ...datos.productos.map((p) => formatNumero(Number(f[p.clave] ?? 0))),
                ],
              }))}
            />
          </Seccion>
        );
      }}
    </ReporteEstado>
  );
}

function Grafico({ datos, ariaLabel }: { datos: DatosSemanales; ariaLabel: string }) {
  const movil = !useMediaQuery('(min-width: 640px)');
  return (
    <div>
      <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Leyenda">
        {datos.capas.map((c) => (
          <li key={c.clave} className="flex items-center gap-2">
            <span className="size-3 rounded-sm" style={{ backgroundColor: c.color }} aria-hidden />
            {c.leyenda}
          </li>
        ))}
      </ul>
      <div
        role="img"
        aria-label={ariaLabel}
        className="h-64 w-full min-w-0 overflow-hidden sm:h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={datos.filas} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="etiqueta"
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
              interval="preserveStartEnd"
              minTickGap={movil ? 24 : 16}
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
              cursor={{ stroke: 'var(--border)' }}
              content={({ active, payload }) => {
                const fila: DatosSemanales['filas'][number] | undefined = active
                  ? payload?.[0]?.payload
                  : undefined;
                if (!fila) return null;
                return (
                  <div className="rounded-md border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
                    <p className="font-medium">{fila.largo}</p>
                    {lineasTooltip(fila, datos.capas).map((l) => (
                      <p key={l.clave} className="flex items-center gap-2 tabular-nums">
                        <span
                          className="size-2.5 rounded-sm"
                          style={{ backgroundColor: l.color }}
                          aria-hidden
                        />
                        {l.texto}
                      </p>
                    ))}
                  </div>
                );
              }}
            />
            {datos.capas.map((c) => (
              <Area
                key={c.clave}
                dataKey={c.clave}
                name={c.leyenda}
                type="monotone"
                stackId="cantidad"
                stroke={c.color}
                strokeWidth={2}
                fill={c.color}
                fillOpacity={0.22}
                dot={
                  datos.filas.length <= 12
                    ? { r: 3, fill: c.color, stroke: 'var(--card)', strokeWidth: 2 }
                    : false
                }
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
