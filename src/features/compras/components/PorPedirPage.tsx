import { formatCantidad } from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import { ShoppingBasket } from 'lucide-react';
import { useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import type { PorPedirItem } from '../api/compras';
import { usePorPedir } from '../hooks/useCompras';
import { codificarPedir } from '../prefill';

const pedidosTexto = (n: number) => `${n} ${n === 1 ? 'pedido' : 'pedidos'}`;

/** Por producto: lo encargado en pedidos abiertos, el stock y lo que falta comprar. */
export function PorPedirPage() {
  const [hasta, setHasta] = useState('');
  const query = usePorPedir(hasta || undefined);
  const filas = query.data ?? [];
  const pedir = codificarPedir(
    filas.map((f) => ({ productoId: f.productoId, cantidad: f.faltante })),
  );

  return (
    <>
      <PageHeader
        titulo="Por pedir"
        descripcion="Lo encargado en pedidos abiertos, más lo vendido sin lote, menos lo que hay en stock."
      >
        <SoloRol roles={['admin', 'bodega']}>
          <Button asChild>
            <Link to="/compras/nueva" search={{ pedir }}>
              <ShoppingBasket aria-hidden /> Registrar compra
            </Link>
          </Button>
        </SoloRol>
      </PageHeader>

      <div className="mb-4 max-w-xs space-y-1.5">
        <Label htmlFor="hasta">Hasta (fecha de entrega, opcional)</Label>
        <Input id="hasta" type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
      </div>

      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => void query.refetch()} />
      ) : filas.length === 0 ? (
        <EstadoVacio
          titulo="No hay pedidos abiertos"
          descripcion="Cuando haya pedidos por entregar, aquí verás qué falta comprar."
        />
      ) : (
        <>
          <ul className="space-y-3 md:hidden">
            {filas.map((f) => (
              <li key={f.productoId} className="rounded-xl border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">{f.nombre}</p>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {pedidosTexto(f.pedidos)}
                  </span>
                </div>
                <dl className="mt-2 grid grid-cols-2 gap-2 text-sm min-[420px]:grid-cols-3">
                  <Dato titulo="Pedido" valor={formatCantidad(f.encargado, f.unidad)} />
                  {f.porRegularizar > 0 && (
                    <Dato
                      titulo="Por regularizar"
                      valor={formatCantidad(f.porRegularizar, f.unidad)}
                    />
                  )}
                  <Dato titulo="En stock" valor={formatCantidad(f.disponible, f.unidad)} />
                  <Dato titulo="Por comprar" valor={porComprar(f)} destacar={f.faltante > 0} />
                </dl>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto rounded-xl border bg-card md:block">
            <table className="w-full text-sm">
              <caption className="sr-only">Productos por pedir al proveedor</caption>
              <thead className="border-b text-left text-muted-foreground">
                <tr>
                  <th scope="col" className="p-3 font-medium">
                    Producto
                  </th>
                  <th scope="col" className="p-3 text-right font-medium">
                    Pedido
                  </th>
                  <th scope="col" className="p-3 text-right font-medium">
                    Por regularizar
                  </th>
                  <th scope="col" className="p-3 text-right font-medium">
                    En stock
                  </th>
                  <th scope="col" className="p-3 text-right font-medium">
                    Por comprar
                  </th>
                  <th scope="col" className="p-3 text-right font-medium">
                    Pedidos
                  </th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {filas.map((f) => (
                  <tr key={f.productoId} className="border-b last:border-0">
                    <th scope="row" className="p-3 text-left font-medium">
                      {f.nombre}
                    </th>
                    <td className="p-3 text-right">{formatCantidad(f.encargado, f.unidad)}</td>
                    <td className="p-3 text-right">
                      {f.porRegularizar > 0 ? formatCantidad(f.porRegularizar, f.unidad) : '—'}
                    </td>
                    <td className="p-3 text-right">{formatCantidad(f.disponible, f.unidad)}</td>
                    <td
                      className={cn(
                        'p-3 text-right',
                        f.faltante > 0 && 'font-semibold text-primary',
                      )}
                    >
                      {porComprar(f)}
                    </td>
                    <td className="p-3 text-right">{f.pedidos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

function Dato({ titulo, valor, destacar }: { titulo: string; valor: string; destacar?: boolean }) {
  return (
    <div className={cn('rounded-lg p-2', destacar ? 'bg-primary/10 text-primary' : 'bg-muted/50')}>
      <dt className="text-xs text-muted-foreground">{titulo}</dt>
      <dd className={cn('tabular-nums', destacar && 'font-semibold')}>{valor}</dd>
    </div>
  );
}

const porComprar = (f: PorPedirItem) =>
  f.faltante > 0 ? formatCantidad(f.faltante, f.unidad) : 'Alcanza';
