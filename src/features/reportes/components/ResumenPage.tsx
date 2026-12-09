import { formatCantidad, type Unidad } from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import { formatFechaNegocio } from '@/shared/lib/dates';
import { formatSoles } from '@/shared/lib/money';
import { Card, CardContent } from '@/shared/ui/card';
import { usePeriodo } from '../hooks/usePeriodo';
import { useResumen } from '../hooks/useReportes';
import { cantidadCsv, unidadCsv } from '../lib/csv';
import { DescargarCsv } from './DescargarCsv';
import { KpiCard } from './KpiCard';
import { PeriodoSelector } from './PeriodoSelector';
import { ProductosSemanaChart } from './ProductosSemanaChart';
import { ReporteEstado } from './ReporteEstado';
import { Seccion } from './Seccion';
import { Tabla } from './Tabla';
import { Variacion } from './Variacion';

export function ResumenPage() {
  const periodo = usePeriodo('este_mes');
  const query = useResumen({ desde: periodo.desde, hasta: periodo.hasta });

  return (
    <>
      <PeriodoSelector periodo={periodo} />
      <ReporteEstado
        query={query}
        esVacio={(d) =>
          d.periodo.pedidos === 0 &&
          d.anterior.pedidos === 0 &&
          d.periodo.cobradoNeto === 0 &&
          d.unidades.length === 0
        }
        vacioTitulo="No hubo ventas en este período"
        altoSkeleton="h-48"
      >
        {(d) => {
          const { periodo: p, anterior: a } = d;
          return (
            <>
              <p className="mb-3 text-sm text-muted-foreground">
                Comparado con el período anterior ({formatFechaNegocio(a.desde)} al{' '}
                {formatFechaNegocio(a.hasta)}).
              </p>
              <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
                <KpiCard titulo="Ventas" valor={formatSoles(p.ventas)}>
                  <Variacion actual={p.ventas} anterior={a.ventas} />
                </KpiCard>
                <KpiCard titulo="Pedidos" valor={String(p.pedidos)}>
                  <Variacion actual={p.pedidos} anterior={a.pedidos} />
                </KpiCard>
                <KpiCard titulo="Ticket promedio" valor={formatSoles(p.ticketPromedio)}>
                  <Variacion actual={p.ticketPromedio} anterior={a.ticketPromedio} />
                </KpiCard>
                <KpiCard titulo="Cobrado (neto)" valor={formatSoles(p.cobradoNeto)}>
                  <Variacion actual={p.cobradoNeto} anterior={a.cobradoNeto} />
                </KpiCard>
                {p.margen !== undefined && (
                  <KpiCard titulo="Margen" valor={formatSoles(p.margen)}>
                    <Variacion actual={p.margen} anterior={a.margen ?? 0} />
                  </KpiCard>
                )}
                {d.ventasSinCosto !== undefined && d.ventasSinCosto > 0 && (
                  <KpiCard
                    titulo="Ventas sin costo asignado (por regularizar)"
                    valor={formatSoles(d.ventasSinCosto)}
                  >
                    <p className="text-sm text-warning">
                      El margen del período está inflado hasta registrar la compra.
                    </p>
                  </KpiCard>
                )}
                <KpiCard titulo="Por cobrar (a hoy)" valor={formatSoles(d.porCobrar)}>
                  <Link
                    to="/ventas/cobranzas"
                    className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Ver cobranzas <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </KpiCard>
              </div>

              <ProductosSemanaChart desde={periodo.desde} hasta={periodo.hasta} />

              <Seccion
                titulo="Unidades vendidas por producto"
                accion={
                  <DescargarCsv
                    nombre={`unidades-${periodo.desde}-${periodo.hasta}`}
                    encabezados={['Producto', 'Unidad', 'Cantidad', 'Cantidad anterior']}
                    filas={d.unidades.map((u) => [
                      u.nombre,
                      unidadCsv(u.unidad as Unidad),
                      cantidadCsv(u.cantidad),
                      cantidadCsv(u.cantidadAnterior),
                    ])}
                  />
                }
              >
                {d.unidades.length === 0 ? (
                  <Card>
                    <CardContent className="text-sm text-muted-foreground">
                      No hubo ventas en este período.
                    </CardContent>
                  </Card>
                ) : (
                  <Tabla
                    caption="Unidades vendidas por producto y comparación con el período anterior"
                    columnas={[
                      { titulo: 'Producto' },
                      { titulo: 'Vendido', num: true },
                      { titulo: 'Anterior', num: true },
                      { titulo: 'Cambio', num: true },
                    ]}
                    filas={d.unidades.map((u) => ({
                      key: String(u.productoId),
                      celdas: [
                        u.nombre,
                        formatCantidad(u.cantidad, u.unidad as Unidad),
                        formatCantidad(u.cantidadAnterior, u.unidad as Unidad),
                        <Variacion
                          key="v"
                          corto
                          actual={u.cantidad}
                          anterior={u.cantidadAnterior}
                        />,
                      ],
                    }))}
                  />
                )}
              </Seccion>
            </>
          );
        }}
      </ReporteEstado>
    </>
  );
}
