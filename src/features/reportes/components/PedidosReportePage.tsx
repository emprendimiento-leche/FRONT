import { ESTADO_LABEL, type EstadoPedido, TIPOS_ENTREGA } from '@leche/back/contract';
import { usePeriodo } from '../hooks/usePeriodo';
import { usePedidosReporte } from '../hooks/useReportes';
import { TIPO_ENTREGA_LABEL } from '../lib/etiquetas';
import { DescargarCsv } from './DescargarCsv';
import { KpiCard } from './KpiCard';
import { PeriodoSelector } from './PeriodoSelector';
import { ReporteEstado } from './ReporteEstado';
import { Seccion } from './Seccion';
import { Tabla } from './Tabla';

const horas = (h: number) => `${h.toLocaleString('es-PE', { maximumFractionDigits: 1 })} h`;

export function PedidosReportePage() {
  const periodo = usePeriodo('este_mes');
  const query = usePedidosReporte({ desde: periodo.desde, hasta: periodo.hasta });

  return (
    <>
      <PeriodoSelector periodo={periodo} />
      <ReporteEstado
        query={query}
        esVacio={(d) => d.total === 0}
        vacioTitulo="No hubo pedidos en este período"
      >
        {(d) => {
          const estados = Object.entries(d.porEstado).sort((a, b) => b[1] - a[1]);
          const nombreEstado = (e: string) => ESTADO_LABEL[e as EstadoPedido] ?? e;
          return (
            <>
              <div className="grid grid-cols-2 gap-3">
                <KpiCard titulo="Pedidos" valor={String(d.total)} />
                <KpiCard titulo="Cancelados" valor={String(d.cancelados)} />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Seccion titulo="Por estado">
                  <Tabla
                    caption="Pedidos por estado"
                    columnas={[{ titulo: 'Estado' }, { titulo: 'Pedidos', num: true }]}
                    filas={estados.map(([e, n]) => ({
                      key: e,
                      celdas: [nombreEstado(e), n],
                    }))}
                  />
                </Seccion>
                <Seccion titulo="Por tipo de entrega">
                  <Tabla
                    caption="Pedidos por tipo de entrega"
                    columnas={[{ titulo: 'Tipo' }, { titulo: 'Pedidos', num: true }]}
                    filas={TIPOS_ENTREGA.map((t) => ({
                      key: t,
                      celdas: [TIPO_ENTREGA_LABEL[t], d.porTipo[t]],
                    }))}
                  />
                </Seccion>
              </div>

              <Seccion
                titulo="Tiempos de entrega"
                accion={
                  <DescargarCsv
                    nombre={`pedidos-${periodo.desde}-${periodo.hasta}`}
                    encabezados={[
                      'Sección',
                      'Concepto',
                      'Pedidos',
                      'Horas de creación a entrega',
                      'Horas de confirmación a entrega',
                    ]}
                    filas={[
                      ...estados.map(([e, n]) => ['Estado', nombreEstado(e), n, null, null]),
                      ...TIPOS_ENTREGA.map((t) => [
                        'Tipo',
                        TIPO_ENTREGA_LABEL[t],
                        d.porTipo[t],
                        null,
                        null,
                      ]),
                      ...TIPOS_ENTREGA.map((t) => {
                        const x = d.tiemposHoras[t];
                        return [
                          'Tiempos',
                          TIPO_ENTREGA_LABEL[t],
                          x.entregados,
                          x.creacionAEntrega,
                          x.confirmadoAEntrega,
                        ];
                      }),
                    ]}
                  />
                }
              >
                <ul className="space-y-2 rounded-xl border bg-card p-4 text-sm">
                  {TIPOS_ENTREGA.map((t) => {
                    const x = d.tiemposHoras[t];
                    const nombre = TIPO_ENTREGA_LABEL[t].toLowerCase();
                    return (
                      <li key={t}>
                        {x.entregados === 0 || x.creacionAEntrega === null ? (
                          <span className="text-muted-foreground">
                            Aún no hay {nombre}s entregados en este período.
                          </span>
                        ) : (
                          <>
                            En promedio, un {nombre} se entrega{' '}
                            <strong className="tabular-nums">{horas(x.creacionAEntrega)}</strong>{' '}
                            después de crearse
                            {x.confirmadoAEntrega !== null && (
                              <>
                                {' '}
                                (<span className="tabular-nums">{horas(x.confirmadoAEntrega)}</span>{' '}
                                después de confirmarse)
                              </>
                            )}
                            .{' '}
                            <span className="text-muted-foreground tabular-nums">
                              Base: {x.entregados} entregados.
                            </span>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Seccion>
            </>
          );
        }}
      </ReporteEstado>
    </>
  );
}
