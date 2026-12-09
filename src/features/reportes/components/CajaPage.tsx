import { METODO_PAGO_LABEL, METODOS_PAGO } from '@leche/back/contract';
import { formatSoles } from '@/shared/lib/money';
import { Card, CardContent } from '@/shared/ui/card';
import { usePeriodo } from '../hooks/usePeriodo';
import { useCobros } from '../hooks/useReportes';
import { solesCsv } from '../lib/csv';
import { etiquetaPeriodo } from '../lib/etiquetas';
import { DescargarCsv } from './DescargarCsv';
import { PeriodoSelector } from './PeriodoSelector';
import { ReporteEstado } from './ReporteEstado';
import { Seccion } from './Seccion';
import { SerieChart } from './SerieChart';
import { Tabla } from './Tabla';

/** Caja: lo que entró por cada medio de pago. Por defecto "Hoy" para cuadrar la caja del día. */
export function CajaPage() {
  const periodo = usePeriodo('hoy');
  const { desde, hasta, agrupar } = periodo;
  const query = useCobros({ desde, hasta, agrupar });

  return (
    <>
      <PeriodoSelector periodo={periodo} mostrarAgrupar />
      <ReporteEstado
        query={query}
        esVacio={(d) => d.totales.cobrado === 0 && d.totales.devuelto === 0}
        vacioTitulo="No hubo cobros en este período"
      >
        {(d) => (
          <>
            <Card className="gap-1 border-primary/40 py-4">
              <CardContent className="px-4">
                <p className="text-sm text-muted-foreground">Total neto cobrado</p>
                <p className="text-4xl font-semibold tabular-nums" data-testid="caja-total">
                  {formatSoles(d.totales.neto)}
                </p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  Cobrado {formatSoles(d.totales.cobrado)} · Devuelto{' '}
                  {formatSoles(d.totales.devuelto)}
                </p>
              </CardContent>
            </Card>

            <ul
              className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3"
              aria-label="Neto por método de pago"
            >
              {METODOS_PAGO.map((m) => {
                const x = d.porMetodo[m];
                return (
                  <li key={m}>
                    <Card className="h-full gap-1 py-4">
                      <CardContent className="px-4">
                        <p className="text-sm text-muted-foreground">{METODO_PAGO_LABEL[m]}</p>
                        <p className="text-2xl font-semibold tabular-nums">{formatSoles(x.neto)}</p>
                        {x.devuelto > 0 && (
                          <p className="text-xs text-muted-foreground tabular-nums">
                            Devuelto {formatSoles(x.devuelto)}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </li>
                );
              })}
            </ul>

            {d.serie.length > 1 && (
              <Seccion titulo="Cobrado neto por período">
                <div className="rounded-xl border bg-card p-4">
                  <SerieChart
                    agrupar={agrupar}
                    nombre="Neto cobrado"
                    ariaLabel={`Gráfico de barras del neto cobrado por período. Total ${formatSoles(d.totales.neto)}. Los mismos datos están en la tabla de abajo.`}
                    puntos={d.serie.map((s) => ({
                      desde: s.desde,
                      hasta: s.hasta,
                      valor: s.neto,
                    }))}
                  />
                </div>
              </Seccion>
            )}

            <Seccion
              titulo="Detalle por período"
              accion={
                <DescargarCsv
                  nombre={`caja-${desde}-${hasta}`}
                  encabezados={['Período', 'Cobrado (S/)', 'Devuelto (S/)', 'Neto (S/)']}
                  filas={[
                    ...d.serie.map((s) => [
                      etiquetaPeriodo(s, agrupar),
                      solesCsv(s.cobrado),
                      solesCsv(s.devuelto),
                      solesCsv(s.neto),
                    ]),
                    [
                      'Total',
                      solesCsv(d.totales.cobrado),
                      solesCsv(d.totales.devuelto),
                      solesCsv(d.totales.neto),
                    ],
                  ]}
                />
              }
            >
              <Tabla
                caption="Cobrado, devuelto y neto por período"
                columnas={[
                  { titulo: 'Período' },
                  { titulo: 'Cobrado', num: true },
                  { titulo: 'Devuelto', num: true },
                  { titulo: 'Neto', num: true },
                ]}
                filas={d.serie.map((s) => ({
                  key: s.periodo,
                  celdas: [
                    etiquetaPeriodo(s, agrupar),
                    formatSoles(s.cobrado),
                    formatSoles(s.devuelto),
                    formatSoles(s.neto),
                  ],
                }))}
                pie={[
                  'Total',
                  formatSoles(d.totales.cobrado),
                  formatSoles(d.totales.devuelto),
                  formatSoles(d.totales.neto),
                ]}
              />
            </Seccion>
          </>
        )}
      </ReporteEstado>
    </>
  );
}
