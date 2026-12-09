import { TIPOS_ENTREGA } from '@leche/back/contract';
import { formatSoles } from '@/shared/lib/money';
import { usePeriodo } from '../hooks/usePeriodo';
import { useVentasReporte } from '../hooks/useReportes';
import { solesCsv } from '../lib/csv';
import { etiquetaPeriodo, formatPct, TIPO_ENTREGA_LABEL } from '../lib/etiquetas';
import { costoDe, margenDe } from '../lib/margen';
import { DescargarCsv } from './DescargarCsv';
import { PeriodoSelector } from './PeriodoSelector';
import { ReporteEstado } from './ReporteEstado';
import { Seccion } from './Seccion';
import { SerieChart } from './SerieChart';
import { Tabla } from './Tabla';

const COLOR_TIPO = {
  despacho: 'bg-viz-1',
  retiro: 'bg-viz-2',
  mostrador: 'bg-viz-3',
} as const;

export function VentasPage() {
  const periodo = usePeriodo('este_mes');
  const { desde, hasta, agrupar } = periodo;
  const query = useVentasReporte({ desde, hasta, agrupar });

  return (
    <>
      <PeriodoSelector periodo={periodo} mostrarAgrupar />
      <ReporteEstado
        query={query}
        esVacio={(d) => d.totales.pedidos === 0}
        vacioTitulo="No hubo ventas en este período"
      >
        {(d) => {
          const admin = margenDe(d.totales) !== undefined;
          const mejor = [...d.serie].sort((a, b) => b.ventas - a.ventas)[0];
          const aria = `Gráfico de barras de ventas ${agrupar === 'dia' ? 'por día' : agrupar === 'semana' ? 'por semana' : 'por mes'}${admin ? ' con el margen como línea' : ''}. Total ${formatSoles(d.totales.ventas)} en ${d.totales.pedidos} pedidos${mejor ? `; el mejor período fue ${etiquetaPeriodo(mejor, agrupar)} con ${formatSoles(mejor.ventas)}` : ''}. Los mismos datos están en la tabla de abajo.`;
          return (
            <>
              <div className="rounded-xl border bg-card p-4">
                <SerieChart
                  agrupar={agrupar}
                  nombre="Ventas"
                  {...(admin ? { nombre2: 'Margen' } : {})}
                  ariaLabel={aria}
                  puntos={d.serie.map((s) => {
                    const margen = margenDe(s);
                    return {
                      desde: s.desde,
                      hasta: s.hasta,
                      valor: s.ventas,
                      ...(margen === undefined ? {} : { valor2: margen }),
                      detalle: `${s.pedidos} ${s.pedidos === 1 ? 'pedido' : 'pedidos'}`,
                    };
                  })}
                />
              </div>

              <Seccion titulo="Por tipo de entrega">
                <ul className="space-y-3 rounded-xl border bg-card p-4">
                  {TIPOS_ENTREGA.map((t) => {
                    const x = d.totales.porTipo[t];
                    const pct = d.totales.ventas > 0 ? (x.ventas / d.totales.ventas) * 100 : 0;
                    return (
                      <li key={t}>
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <span className="font-medium">{TIPO_ENTREGA_LABEL[t]}</span>
                          <span className="tabular-nums">
                            {formatSoles(x.ventas)} · {formatPct(Math.round(pct * 10) / 10)}
                          </span>
                        </div>
                        <div className="mt-1 h-2 rounded-full bg-muted" aria-hidden>
                          <div
                            className={`h-2 rounded-full ${COLOR_TIPO[t]}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                          {x.pedidos} {x.pedidos === 1 ? 'pedido' : 'pedidos'}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </Seccion>

              <Seccion
                titulo="Detalle por período"
                accion={
                  <DescargarCsv
                    nombre={`ventas-${desde}-${hasta}`}
                    encabezados={[
                      'Período',
                      'Pedidos',
                      'Ventas (S/)',
                      'Descuentos (S/)',
                      'Envíos (S/)',
                      ...(admin ? ['Costo (S/)', 'Margen (S/)'] : []),
                    ]}
                    filas={[
                      ...d.serie.map((s) => [
                        etiquetaPeriodo(s, agrupar),
                        s.pedidos,
                        solesCsv(s.ventas),
                        solesCsv(s.descuentos),
                        solesCsv(s.envios),
                        ...(admin ? [solesCsv(costoDe(s) ?? 0), solesCsv(margenDe(s) ?? 0)] : []),
                      ]),
                      [
                        'Total',
                        d.totales.pedidos,
                        solesCsv(d.totales.ventas),
                        solesCsv(d.totales.descuentos),
                        solesCsv(d.totales.envios),
                        ...(admin
                          ? [solesCsv(costoDe(d.totales) ?? 0), solesCsv(margenDe(d.totales) ?? 0)]
                          : []),
                      ],
                    ]}
                  />
                }
              >
                <Tabla
                  caption="Ventas por período"
                  columnas={[
                    { titulo: 'Período' },
                    { titulo: 'Pedidos', num: true },
                    { titulo: 'Ventas', num: true },
                    { titulo: 'Descuentos', num: true },
                    { titulo: 'Envíos', num: true },
                    ...(admin
                      ? [
                          { titulo: 'Costo', num: true },
                          { titulo: 'Margen', num: true },
                        ]
                      : []),
                  ]}
                  filas={d.serie.map((s) => ({
                    key: s.periodo,
                    celdas: [
                      etiquetaPeriodo(s, agrupar),
                      s.pedidos,
                      formatSoles(s.ventas),
                      formatSoles(s.descuentos),
                      formatSoles(s.envios),
                      ...(admin
                        ? [formatSoles(costoDe(s) ?? 0), formatSoles(margenDe(s) ?? 0)]
                        : []),
                    ],
                  }))}
                  pie={[
                    'Total',
                    d.totales.pedidos,
                    formatSoles(d.totales.ventas),
                    formatSoles(d.totales.descuentos),
                    formatSoles(d.totales.envios),
                    ...(admin
                      ? [
                          formatSoles(costoDe(d.totales) ?? 0),
                          formatSoles(margenDe(d.totales) ?? 0),
                        ]
                      : []),
                  ]}
                />
              </Seccion>
            </>
          );
        }}
      </ReporteEstado>
    </>
  );
}
