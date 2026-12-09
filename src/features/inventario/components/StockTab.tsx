import { formatCantidad } from '@leche/back/contract';
import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { formatFechaNegocio } from '@/shared/lib/dates';
import { formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { useStock } from '../hooks/useInventario';
import { AjusteDialog } from './AjusteDialog';
import { StockBadges } from './StockBadges';

export function StockTab() {
  const query = useStock();
  const [ajustando, setAjustando] = useState(false);

  return (
    <>
      <div className="mb-4 flex justify-end">
        <SoloRol roles={['admin', 'bodega']}>
          <Button variant="outline" onClick={() => setAjustando(true)}>
            <SlidersHorizontal aria-hidden /> Ajuste de inventario
          </Button>
        </SoloRol>
      </div>

      <p className="mb-4 text-sm text-muted-foreground">
        Disponible = físico − reservado en pedidos − vencido − por regularizar (vendido sin lote).
      </p>

      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.length === 0 ? (
        <EstadoVacio
          titulo="Aún no hay productos"
          descripcion="Crea productos para ver su stock."
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-lg border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted text-left text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Producto
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Físico
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Vencido
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Por regularizar
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Disponible
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Mínimo
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Valorizado
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Próx. vencimiento
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Alertas
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {query.data.map((f) => (
                  <tr key={f.productoId}>
                    <td className="px-3 py-2">
                      <p className="font-medium">{f.nombre}</p>
                      <p className="font-mono text-xs text-muted-foreground">{f.sku}</p>
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {formatCantidad(f.fisico, f.unidad)}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {formatCantidad(f.vencido, f.unidad)}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {f.porRegularizar > 0 ? formatCantidad(f.porRegularizar, f.unidad) : '—'}
                    </td>
                    <td
                      className={cn(
                        'px-3 py-2 text-right font-medium whitespace-nowrap tabular-nums',
                        f.disponible < 0 && 'text-warning',
                      )}
                    >
                      {formatCantidad(f.disponible, f.unidad)}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {formatCantidad(f.stockMinimo, f.unidad)}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {formatSoles(f.valorizado)}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {f.proximoVencimiento ? formatFechaNegocio(f.proximoVencimiento) : '—'}
                    </td>
                    <td className="px-3 py-2">
                      <StockBadges fila={f} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {query.data.map((f) => (
              <li key={f.productoId}>
                <Card>
                  <CardContent className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium">{f.nombre}</p>
                        <p className="font-mono text-xs text-muted-foreground">{f.sku}</p>
                      </div>
                      <p
                        className={cn(
                          'text-right text-lg font-semibold tabular-nums',
                          f.disponible < 0 && 'text-warning',
                        )}
                      >
                        {formatCantidad(f.disponible, f.unidad)}
                      </p>
                    </div>
                    <StockBadges fila={f} />
                    <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
                      <Dato label="Físico" valor={formatCantidad(f.fisico, f.unidad)} />
                      <Dato label="Vencido" valor={formatCantidad(f.vencido, f.unidad)} />
                      {f.porRegularizar > 0 && (
                        <Dato
                          label="Por regularizar"
                          valor={formatCantidad(f.porRegularizar, f.unidad)}
                          aviso
                        />
                      )}
                      <Dato label="Mínimo" valor={formatCantidad(f.stockMinimo, f.unidad)} />
                      <Dato label="Valorizado" valor={formatSoles(f.valorizado)} />
                      <Dato
                        label="Próx. vencimiento"
                        valor={
                          f.proximoVencimiento ? formatFechaNegocio(f.proximoVencimiento) : '—'
                        }
                      />
                    </dl>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
      <AjusteDialog open={ajustando} onOpenChange={setAjustando} />
    </>
  );
}

function Dato({ label, valor, aviso }: { label: string; valor: string; aviso?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('tabular-nums', aviso && 'text-warning')}>{valor}</dd>
    </div>
  );
}
