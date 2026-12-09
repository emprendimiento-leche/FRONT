import { formatCantidad, type Unidad } from '@leche/back/contract';
import { formatSoles } from '@/shared/lib/money';
import { usePeriodo } from '../hooks/usePeriodo';
import { useInventarioReporte } from '../hooks/useReportes';
import { cantidadCsv, solesCsv, unidadCsv } from '../lib/csv';
import { DescargarCsv } from './DescargarCsv';
import { KpiCard } from './KpiCard';
import { PeriodoSelector } from './PeriodoSelector';
import { ReporteEstado } from './ReporteEstado';
import { Seccion } from './Seccion';
import { Tabla } from './Tabla';

export function InventarioReportePage() {
  const periodo = usePeriodo('este_mes');
  const { desde, hasta } = periodo;
  const query = useInventarioReporte({ desde, hasta });

  return (
    <>
      <PeriodoSelector periodo={periodo} />
      <ReporteEstado
        query={query}
        esVacio={(d) =>
          d.mermas.items.length === 0 &&
          d.compras.proveedores.length === 0 &&
          d.stockValorizado.productos.length === 0
        }
        vacioTitulo="No hubo movimientos de inventario en este período"
      >
        {(d) => (
          <>
            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">
              <KpiCard titulo="Mermas (valor)" valor={formatSoles(d.mermas.totalValor)} />
              <KpiCard titulo="Compras" valor={formatSoles(d.compras.total)} />
              <KpiCard titulo="Stock valorizado" valor={formatSoles(d.stockValorizado.total)} />
            </div>

            <Seccion
              titulo="Mermas"
              accion={
                <DescargarCsv
                  nombre={`mermas-${desde}-${hasta}`}
                  encabezados={['Producto', 'Motivo', 'Cantidad', 'Unidad', 'Valor (S/)']}
                  filas={d.mermas.items.map((m) => [
                    m.nombre,
                    m.motivo || 'Sin motivo',
                    cantidadCsv(m.cantidad),
                    unidadCsv(m.unidad as Unidad),
                    solesCsv(m.valor),
                  ])}
                />
              }
            >
              {d.mermas.items.length === 0 ? (
                <p className="text-sm text-muted-foreground">No hubo mermas en este período.</p>
              ) : (
                <Tabla
                  caption="Mermas por producto y motivo"
                  columnas={[
                    { titulo: 'Producto' },
                    { titulo: 'Motivo' },
                    { titulo: 'Cantidad', num: true },
                    { titulo: 'Valor', num: true },
                  ]}
                  filas={d.mermas.items.map((m) => ({
                    key: `${m.productoId}-${m.motivo}`,
                    celdas: [
                      m.nombre,
                      m.motivo || 'Sin motivo',
                      formatCantidad(m.cantidad, m.unidad as Unidad),
                      formatSoles(m.valor),
                    ],
                  }))}
                  pie={['Total', '', '', formatSoles(d.mermas.totalValor)]}
                />
              )}
            </Seccion>

            <Seccion
              titulo="Compras por proveedor"
              accion={
                <DescargarCsv
                  nombre={`compras-${desde}-${hasta}`}
                  encabezados={[
                    'Proveedor',
                    'Producto',
                    'Cantidad',
                    'Unidad',
                    'Importe (S/)',
                    'Costo promedio por unidad (S/)',
                  ]}
                  filas={d.compras.proveedores.flatMap((p) =>
                    p.productos.map((x) => [
                      p.nombre,
                      x.nombre,
                      cantidadCsv(x.cantidad),
                      unidadCsv(x.unidad as Unidad),
                      solesCsv(x.importe),
                      solesCsv(x.costoPromedio),
                    ]),
                  )}
                />
              }
            >
              {d.compras.proveedores.length === 0 ? (
                <p className="text-sm text-muted-foreground">No hubo compras en este período.</p>
              ) : (
                <ul className="space-y-3">
                  {d.compras.proveedores.map((p) => (
                    <li key={p.proveedorId} className="rounded-xl border bg-card p-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-medium">{p.nombre}</span>
                        <span className="font-semibold tabular-nums">{formatSoles(p.total)}</span>
                      </div>
                      <p className="mb-2 text-sm text-muted-foreground tabular-nums">
                        {p.compras} {p.compras === 1 ? 'compra' : 'compras'}
                      </p>
                      <Tabla
                        caption={`Productos comprados a ${p.nombre}`}
                        columnas={[
                          { titulo: 'Producto' },
                          { titulo: 'Cantidad', num: true },
                          { titulo: 'Importe', num: true },
                          { titulo: 'Costo prom.', num: true },
                        ]}
                        filas={p.productos.map((x) => ({
                          key: String(x.productoId),
                          celdas: [
                            x.nombre,
                            formatCantidad(x.cantidad, x.unidad as Unidad),
                            formatSoles(x.importe),
                            formatSoles(x.costoPromedio),
                          ],
                        }))}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </Seccion>

            <Seccion
              titulo="Stock valorizado (a hoy)"
              accion={
                <DescargarCsv
                  nombre={`stock-valorizado-${hasta}`}
                  encabezados={['Producto', 'Existencia', 'Unidad', 'Valor (S/)']}
                  filas={d.stockValorizado.productos.map((s) => [
                    s.nombre,
                    cantidadCsv(s.fisico),
                    unidadCsv(s.unidad as Unidad),
                    solesCsv(s.valorizado),
                  ])}
                />
              }
            >
              <Tabla
                caption="Stock valorizado por producto"
                columnas={[
                  { titulo: 'Producto' },
                  { titulo: 'Existencia', num: true },
                  { titulo: 'Valor', num: true },
                ]}
                filas={d.stockValorizado.productos.map((s) => ({
                  key: String(s.productoId),
                  celdas: [
                    s.nombre,
                    formatCantidad(s.fisico, s.unidad as Unidad),
                    formatSoles(s.valorizado),
                  ],
                }))}
                pie={['Total', '', formatSoles(d.stockValorizado.total)]}
              />
            </Seccion>
          </>
        )}
      </ReporteEstado>
    </>
  );
}
