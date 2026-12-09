import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { useProveedoresTodos } from '@/features/proveedores/hooks/useProveedores';
import { CargarMas } from '@/shared/components/CargarMas';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { FiltroSelect } from '@/shared/components/FiltroSelect';
import { PageHeader } from '@/shared/components/PageHeader';
import { formatFechaNegocio } from '@/shared/lib/dates';
import { formatSoles } from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import type { CompraResumen } from '../api/compras';
import { useCompras } from '../hooks/useCompras';
import { EstadoCompraBadge } from './EstadoCompraBadge';

const itemsTexto = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`;

export function ComprasPage() {
  const [proveedor, setProveedor] = useState<string | undefined>();
  const [estado, setEstado] = useState<string | undefined>();
  const proveedores = useProveedoresTodos();
  const query = useCompras({
    ...(proveedor ? { proveedorId: Number(proveedor) } : {}),
    ...(estado === 'registrada' || estado === 'anulada' ? { estado } : {}),
  });
  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);
  const hayFiltros = Boolean(proveedor || estado);
  const sinDatos = !query.isPending && !query.isError && items.length === 0 && !hayFiltros;

  return (
    <>
      <PageHeader titulo="Compras" descripcion="Ingresos de mercadería de tus proveedores.">
        {!sinDatos && (
          <SoloRol roles={['admin', 'bodega']}>
            <Button asChild>
              <Link to="/compras/nueva">
                <Plus aria-hidden /> Nueva compra
              </Link>
            </Button>
          </SoloRol>
        )}
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        <FiltroSelect
          label="Filtrar por proveedor"
          todosLabel="Todos los proveedores"
          value={proveedor}
          onChange={setProveedor}
          options={(proveedores.data ?? []).map((p) => ({ value: String(p.id), label: p.nombre }))}
          className="w-full sm:w-60"
        />
        <FiltroSelect
          label="Filtrar por estado"
          todosLabel="Todos los estados"
          value={estado}
          onChange={setEstado}
          options={[
            { value: 'registrada', label: 'Registradas' },
            { value: 'anulada', label: 'Anuladas' },
          ]}
          className="w-full sm:w-44"
        />
      </div>

      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : items.length === 0 ? (
        <EstadoVacio
          titulo={hayFiltros ? 'No hay compras con esos filtros' : 'Aún no hay compras'}
          descripcion={hayFiltros ? 'Prueba con otros filtros.' : 'Registra la primera.'}
        >
          {sinDatos && (
            <SoloRol roles={['admin', 'bodega']}>
              <Button asChild>
                <Link to="/compras/nueva">
                  <Plus aria-hidden /> Nueva compra
                </Link>
              </Button>
            </SoloRol>
          )}
        </EstadoVacio>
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
                    Proveedor
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Documento
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Items
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Total
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/50">
                    <td className="px-3 py-2 whitespace-nowrap">
                      <Link
                        to="/compras/$id"
                        params={{ id: String(c.id) }}
                        className="font-medium text-primary underline-offset-4 hover:underline"
                      >
                        {formatFechaNegocio(c.fecha)}
                      </Link>
                    </td>
                    <td className="px-3 py-2">{c.proveedorNombre}</td>
                    <td className="px-3 py-2">{c.numeroDocumento ?? '—'}</td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {c.itemsCount}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {formatSoles(c.total)}
                    </td>
                    <td className="px-3 py-2">
                      <EstadoCompraBadge estado={c.estado} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {items.map((c) => (
              <li key={c.id}>
                <CompraTarjeta compra={c} />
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

function CompraTarjeta({ compra: c }: { compra: CompraResumen }) {
  return (
    <Link to="/compras/$id" params={{ id: String(c.id) }} className="block rounded-xl">
      <Card className="transition-colors hover:bg-accent">
        <CardContent className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium">{c.proveedorNombre}</p>
            <EstadoCompraBadge estado={c.estado} />
          </div>
          <p className="text-sm text-muted-foreground">
            {formatFechaNegocio(c.fecha)} · {c.numeroDocumento ?? 'Sin documento'} ·{' '}
            {itemsTexto(c.itemsCount)}
          </p>
          <p className="text-lg font-semibold tabular-nums">{formatSoles(c.total)}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
