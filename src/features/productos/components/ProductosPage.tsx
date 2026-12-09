import { formatCantidad, UNIDAD_INFO } from '@leche/back/contract';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { useCategorias } from '@/features/categorias/hooks/useCategorias';
import { Buscador } from '@/shared/components/Buscador';
import { CargarMas } from '@/shared/components/CargarMas';
import { EstadoBadge } from '@/shared/components/EstadoBadge';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { FiltroSelect } from '@/shared/components/FiltroSelect';
import { PageHeader } from '@/shared/components/PageHeader';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { useDebouncedValue } from '@/shared/lib/debounce';
import { formatSoles } from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import type { Producto } from '../api/productos';
import { useProductos } from '../hooks/useProductos';
import { PrecioDialog } from './PrecioDialog';
import { ProductoAcciones } from './ProductoAcciones';
import { ProductoForm } from './ProductoForm';

const col = createColumnHelper<Producto>();

export function ProductosPage() {
  const [busqueda, setBusqueda] = useState('');
  const [categoriaId, setCategoriaId] = useState<string | undefined>();
  const [estado, setEstado] = useState<string | undefined>('activos');
  const [formulario, setFormulario] = useState<Producto | 'nuevo' | null>(null);
  const [precioDe, setPrecioDe] = useState<Producto | null>(null);

  const q = useDebouncedValue(busqueda.trim(), 300);
  const filtros = {
    ...(q ? { q } : {}),
    ...(categoriaId ? { categoriaId: Number(categoriaId) } : {}),
    ...(estado ? { activo: estado === 'activos' } : {}),
  };
  const query = useProductos(filtros);
  const categorias = useCategorias();
  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);

  const columnas = useMemo(
    () => [
      col.accessor('sku', {
        header: 'Código',
        cell: (c) => <span className="font-mono text-xs whitespace-nowrap">{c.getValue()}</span>,
      }),
      col.accessor('nombre', {
        header: 'Nombre',
        cell: (c) => <span className="font-medium">{c.getValue()}</span>,
      }),
      col.accessor('categoriaNombre', { header: 'Categoría', cell: (c) => c.getValue() ?? '—' }),
      col.accessor('unidad', { header: 'Unidad', cell: (c) => UNIDAD_INFO[c.getValue()].label }),
      col.accessor('stockMinimo', {
        header: () => <span className="block text-right">Stock mín.</span>,
        cell: (c) => (
          <span className="block text-right whitespace-nowrap tabular-nums">
            {formatCantidad(c.getValue(), c.row.original.unidad)}
          </span>
        ),
      }),
      col.accessor('precioVenta', {
        header: () => <span className="block text-right">Precio</span>,
        cell: (c) => (
          <span className="block text-right whitespace-nowrap tabular-nums">
            {formatSoles(c.getValue())}
          </span>
        ),
      }),
      col.accessor('activo', {
        header: 'Estado',
        cell: (c) => <EstadoBadge activo={c.getValue()} />,
      }),
      col.display({
        id: 'acciones',
        header: () => (
          <SoloRol roles={['admin']}>
            <span className="sr-only">Acciones</span>
          </SoloRol>
        ),
        cell: (c) => (
          <ProductoAcciones
            producto={c.row.original}
            onEditar={setFormulario}
            onPrecio={setPrecioDe}
          />
        ),
      }),
    ],
    [],
  );
  const table = useReactTable({
    data: items,
    columns: columnas,
    getCoreRowModel: getCoreRowModel(),
  });

  const hayFiltros = Boolean(q || categoriaId || estado);
  const sinDatos = !query.isPending && !query.isError && items.length === 0 && !hayFiltros;

  return (
    <>
      <PageHeader descripcion="Catálogo con precios en soles.">
        {!sinDatos && (
          <SoloRol roles={['admin']}>
            <Button onClick={() => setFormulario('nuevo')}>
              <Plus aria-hidden /> Nuevo producto
            </Button>
          </SoloRol>
        )}
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        <Buscador
          value={busqueda}
          onChange={setBusqueda}
          placeholder="Buscar por nombre o código"
        />
        <FiltroSelect
          label="Filtrar por categoría"
          todosLabel="Todas las categorías"
          value={categoriaId}
          onChange={setCategoriaId}
          options={(categorias.data ?? []).map((c) => ({ value: String(c.id), label: c.nombre }))}
          className="w-full sm:w-52"
        />
        <FiltroSelect
          label="Filtrar por estado"
          todosLabel="Todos los estados"
          value={estado}
          onChange={setEstado}
          options={[
            { value: 'activos', label: 'Activos' },
            { value: 'inactivos', label: 'Inactivos' },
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
          titulo={hayFiltros ? 'No hay productos con esos filtros' : 'Aún no hay productos'}
          descripcion={hayFiltros ? 'Prueba con otra búsqueda.' : 'Crea el primero para empezar.'}
        >
          {sinDatos && (
            <SoloRol roles={['admin']}>
              <Button onClick={() => setFormulario('nuevo')}>
                <Plus aria-hidden /> Nuevo producto
              </Button>
            </SoloRol>
          )}
        </EstadoVacio>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-lg border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted text-left text-xs text-muted-foreground uppercase">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((h) => (
                      <th key={h.id} scope="col" className="px-3 py-3 font-medium">
                        {flexRender(h.column.columnDef.header, h.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y">
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-3 py-2 align-middle">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {items.map((p) => (
              <li key={p.id}>
                <Card>
                  <CardContent className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium">{p.nombre}</p>
                        <p className="font-mono text-xs text-muted-foreground">{p.sku}</p>
                      </div>
                      <EstadoBadge activo={p.activo} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {p.categoriaNombre ?? 'Sin categoría'} · {UNIDAD_INFO[p.unidad].label}
                    </p>
                    <p className="text-lg font-semibold tabular-nums">
                      {formatSoles(p.precioVenta)}
                      <span className="ml-2 text-sm font-normal text-muted-foreground">
                        Mín. {formatCantidad(p.stockMinimo, p.unidad)}
                      </span>
                    </p>
                    <ProductoAcciones
                      producto={p}
                      onEditar={setFormulario}
                      onPrecio={setPrecioDe}
                    />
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

      <ResponsiveModal
        open={formulario !== null}
        onOpenChange={(o) => !o && setFormulario(null)}
        title={formulario === 'nuevo' ? 'Nuevo producto' : 'Editar producto'}
      >
        {formulario !== null && (
          <ProductoForm
            key={formulario === 'nuevo' ? 'nuevo' : formulario.id}
            {...(formulario === 'nuevo' ? {} : { producto: formulario })}
            onDone={() => setFormulario(null)}
          />
        )}
      </ResponsiveModal>
      <PrecioDialog producto={precioDe} onClose={() => setPrecioDe(null)} />
    </>
  );
}
