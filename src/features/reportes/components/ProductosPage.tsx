import { formatCantidad, type Unidad } from '@leche/back/contract';
import { formatSoles } from '@/shared/lib/money';
import { usePeriodo } from '../hooks/usePeriodo';
import { useProductosReporte } from '../hooks/useReportes';
import { cantidadCsv, solesCsv, unidadCsv } from '../lib/csv';
import { formatPct } from '../lib/etiquetas';
import { costoDe, margenDe } from '../lib/margen';
import { DescargarCsv } from './DescargarCsv';
import { PeriodoSelector } from './PeriodoSelector';
import { ReporteEstado } from './ReporteEstado';
import { Seccion } from './Seccion';

export function ProductosPage() {
  const periodo = usePeriodo('este_mes');
  const query = useProductosReporte({ desde: periodo.desde, hasta: periodo.hasta });

  return (
    <>
      <PeriodoSelector periodo={periodo} />
      <ReporteEstado
        query={query}
        esVacio={(d) => d.productos.length === 0}
        vacioTitulo="No hubo ventas en este período"
      >
        {(d) => {
          const admin = d.productos.some((p) => margenDe(p) !== undefined);
          const maxIngreso = Math.max(1, ...d.productos.map((p) => p.ingreso));
          return (
            <Seccion
              titulo={`Ranking de productos · ${formatSoles(d.totalIngreso)}`}
              accion={
                <DescargarCsv
                  nombre={`productos-${periodo.desde}-${periodo.hasta}`}
                  encabezados={[
                    'Producto',
                    'Cantidad',
                    'Unidad',
                    'Ingreso (S/)',
                    '% del total',
                    ...(admin ? ['Costo (S/)', 'Margen (S/)'] : []),
                  ]}
                  filas={d.productos.map((p) => [
                    p.nombre,
                    cantidadCsv(p.cantidad),
                    unidadCsv(p.unidad as Unidad),
                    solesCsv(p.ingreso),
                    p.porcentaje,
                    ...(admin ? [solesCsv(costoDe(p) ?? 0), solesCsv(margenDe(p) ?? 0)] : []),
                  ])}
                />
              }
            >
              <ol className="divide-y rounded-xl border bg-card" aria-label="Productos por ingreso">
                {d.productos.map((p, i) => (
                  <li key={p.productoId} className="space-y-1.5 px-4 py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 font-medium">
                        <span className="mr-2 text-muted-foreground tabular-nums">{i + 1}.</span>
                        {p.nombre}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums">
                        {formatSoles(p.ingreso)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted" aria-hidden>
                      <div
                        className="h-2 rounded-full bg-viz-1"
                        style={{ width: `${(p.ingreso / maxIngreso) * 100}%` }}
                      />
                    </div>
                    <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground tabular-nums">
                      <span>{formatCantidad(p.cantidad, p.unidad as Unidad)}</span>
                      <span>{formatPct(p.porcentaje)} del total</span>
                      {admin && <span>Margen {formatSoles(margenDe(p) ?? 0)}</span>}
                    </p>
                  </li>
                ))}
              </ol>
            </Seccion>
          );
        }}
      </ReporteEstado>
    </>
  );
}
