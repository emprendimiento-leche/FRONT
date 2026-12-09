import { formatCantidad, type Unidad } from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useProductosTodos } from '@/features/productos/hooks/useProductos';
import { CargarMas } from '@/shared/components/CargarMas';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { formatFecha } from '@/shared/lib/dates';
import { cn } from '@/shared/lib/utils';
import { Card, CardContent } from '@/shared/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import type { MovimientoKardex } from '../api/inventario';
import { useKardex } from '../hooks/useInventario';

const TIPO_LABEL: Record<string, string> = {
  entrada_compra: 'Entrada por compra',
  salida_venta: 'Salida por venta',
  merma: 'Merma',
  ajuste: 'Corrección de cantidad',
  anulacion_compra: 'Anulación de compra',
};

export function KardexTab({
  productoId,
  onProducto,
}: {
  productoId: number | undefined;
  onProducto: (id: number) => void;
}) {
  const productos = useProductosTodos();
  const query = useKardex(productoId);
  const movimientos = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);
  const unidad: Unidad = query.data?.pages[0]?.unidad ?? 'unidad';

  return (
    <>
      <div className="mb-4">
        <Select
          value={productoId === undefined ? '' : String(productoId)}
          onValueChange={(v) => onProducto(Number(v))}
        >
          <SelectTrigger aria-label="Producto" className="w-full sm:w-72">
            <SelectValue placeholder="Selecciona un producto" />
          </SelectTrigger>
          <SelectContent>
            {(productos.data ?? []).map((p) => (
              <SelectItem key={p.id} value={String(p.id)}>
                {p.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {productoId === undefined ? (
        <EstadoVacio
          titulo="Elige un producto"
          descripcion="Verás todos sus movimientos, del más reciente al más antiguo."
        />
      ) : query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : movimientos.length === 0 ? (
        <EstadoVacio
          titulo="Sin movimientos"
          descripcion="Este producto aún no tiene entradas ni salidas."
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-lg border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted text-left text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Fecha
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Tipo
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Lote
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Cantidad
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Saldo
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Usuario
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Detalle
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {movimientos.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2 whitespace-nowrap">{formatFecha(m.fecha)}</td>
                    <td className="px-3 py-2">{TIPO_LABEL[m.tipo] ?? m.tipo}</td>
                    <td className="px-3 py-2 font-mono text-xs">{m.codigoLote}</td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      <Cantidad m={m} unidad={unidad} />
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {formatCantidad(m.saldo, unidad)}
                    </td>
                    <td className="px-3 py-2">{m.usuarioNombre}</td>
                    <td className="px-3 py-2">
                      <Detalle m={m} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {movimientos.map((m) => (
              <li key={m.id}>
                <Card>
                  <CardContent className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium">{TIPO_LABEL[m.tipo] ?? m.tipo}</p>
                      <Cantidad m={m} unidad={unidad} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatFecha(m.fecha)} · lote{' '}
                      <span className="font-mono">{m.codigoLote}</span>
                    </p>
                    <p className="text-sm tabular-nums">Saldo {formatCantidad(m.saldo, unidad)}</p>
                    <p className="text-sm">
                      {m.usuarioNombre} · <Detalle m={m} />
                    </p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>

          <CargarMas
            hasNextPage={query.hasNextPage}
            isFetching={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          />
        </>
      )}
    </>
  );
}

function Cantidad({ m, unidad }: { m: MovimientoKardex; unidad: Unidad }) {
  const entra = m.cantidad > 0;
  return (
    <span className={cn('font-semibold tabular-nums', entra ? 'text-success' : 'text-destructive')}>
      {entra ? '+' : ''}
      {formatCantidad(m.cantidad, unidad)}
    </span>
  );
}

function Detalle({ m }: { m: MovimientoKardex }) {
  if (m.referenciaTipo === 'compra' && m.referenciaId !== null) {
    return (
      <Link
        to="/compras/$id"
        params={{ id: String(m.referenciaId) }}
        className="text-primary underline-offset-4 hover:underline"
      >
        Compra N.º {m.referenciaId}
      </Link>
    );
  }
  return <span>{m.motivo ?? '—'}</span>;
}
