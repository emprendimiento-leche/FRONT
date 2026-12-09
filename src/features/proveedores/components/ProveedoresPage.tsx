import { Mail, Pencil, Phone, Plus, Power } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { Buscador } from '@/shared/components/Buscador';
import { CargarMas } from '@/shared/components/CargarMas';
import { ConfirmarDesactivacion } from '@/shared/components/ConfirmarDesactivacion';
import { EstadoBadge } from '@/shared/components/EstadoBadge';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { FiltroSelect } from '@/shared/components/FiltroSelect';
import { PageHeader } from '@/shared/components/PageHeader';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { useDebouncedValue } from '@/shared/lib/debounce';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import type { Proveedor } from '../api/proveedores';
import { useActualizarProveedor, useProveedores } from '../hooks/useProveedores';
import { ProveedorForm } from './ProveedorForm';

function Acciones({ p, onEditar }: { p: Proveedor; onEditar: (p: Proveedor) => void }) {
  const actualizar = useActualizarProveedor();
  return (
    <SoloRol roles={['admin']}>
      <div className="flex flex-wrap gap-1">
        <Button variant="ghost" size="sm" onClick={() => onEditar(p)}>
          <Pencil aria-hidden /> Editar
        </Button>
        {p.activo ? (
          <ConfirmarDesactivacion
            entidad="el proveedor"
            nombre={p.nombre}
            disabled={actualizar.isPending}
            onConfirm={() =>
              actualizar.mutate({
                id: p.id,
                cambios: { activo: false },
                mensaje: 'Proveedor desactivado',
              })
            }
          />
        ) : (
          <Button
            variant="ghost"
            size="sm"
            disabled={actualizar.isPending}
            onClick={() =>
              actualizar.mutate({
                id: p.id,
                cambios: { activo: true },
                mensaje: 'Proveedor activado',
              })
            }
          >
            <Power aria-hidden /> Activar
          </Button>
        )}
      </div>
    </SoloRol>
  );
}

export function ProveedoresPage({ qInicial }: { qInicial?: string | undefined }) {
  const [busqueda, setBusqueda] = useState(qInicial ?? '');
  const [estado, setEstado] = useState<string | undefined>();
  const [formulario, setFormulario] = useState<Proveedor | 'nuevo' | null>(null);

  // Llegar desde el aviso "ya registrado" del formulario: filtra y cierra el modal.
  useEffect(() => {
    if (qInicial) {
      setBusqueda(qInicial);
      setFormulario(null);
    }
  }, [qInicial]);

  const q = useDebouncedValue(busqueda.trim(), 300);
  const query = useProveedores({
    ...(q ? { q } : {}),
    ...(estado ? { activo: estado === 'activos' } : {}),
  });
  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);
  const hayFiltros = Boolean(q || estado);
  const sinDatos = !query.isPending && !query.isError && items.length === 0 && !hayFiltros;

  return (
    <>
      <PageHeader descripcion="Contactos de quienes nos abastecen.">
        {!sinDatos && (
          <SoloRol roles={['admin']}>
            <Button onClick={() => setFormulario('nuevo')}>
              <Plus aria-hidden /> Nuevo proveedor
            </Button>
          </SoloRol>
        )}
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        <Buscador value={busqueda} onChange={setBusqueda} placeholder="Buscar por nombre o RUC" />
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
          titulo={hayFiltros ? 'No hay proveedores con esos filtros' : 'Aún no hay proveedores'}
          descripcion={
            hayFiltros ? 'Prueba con otra búsqueda.' : 'Registra el primero para empezar.'
          }
        >
          {sinDatos && (
            <SoloRol roles={['admin']}>
              <Button onClick={() => setFormulario('nuevo')}>
                <Plus aria-hidden /> Nuevo proveedor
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
                  {['Nombre', 'RUC', 'Contacto', 'Teléfono', 'Email', 'Estado'].map((h) => (
                    <th key={h} scope="col" className="px-3 py-3 font-medium">
                      {h}
                    </th>
                  ))}
                  <th scope="col" className="px-3 py-3">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2 font-medium">{p.nombre}</td>
                    <td className="px-3 py-2 font-mono text-xs">{p.documento ?? '—'}</td>
                    <td className="px-3 py-2">{p.contacto ?? '—'}</td>
                    <td className="px-3 py-2">{p.telefono ?? '—'}</td>
                    <td className="px-3 py-2">{p.email ?? '—'}</td>
                    <td className="px-3 py-2">
                      <EstadoBadge activo={p.activo} />
                    </td>
                    <td className="px-3 py-2">
                      <Acciones p={p} onEditar={setFormulario} />
                    </td>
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
                        {p.documento && (
                          <p className="font-mono text-xs text-muted-foreground">
                            RUC {p.documento}
                          </p>
                        )}
                      </div>
                      <EstadoBadge activo={p.activo} />
                    </div>
                    {p.contacto && <p className="text-sm">{p.contacto}</p>}
                    {p.telefono && (
                      <a
                        href={`tel:${p.telefono}`}
                        className="flex min-h-11 items-center gap-2 text-sm text-primary underline"
                      >
                        <Phone className="size-4" aria-hidden /> {p.telefono}
                      </a>
                    )}
                    {p.email && (
                      <a
                        href={`mailto:${p.email}`}
                        className="flex min-h-11 items-center gap-2 break-all text-sm text-primary underline"
                      >
                        <Mail className="size-4 shrink-0" aria-hidden /> {p.email}
                      </a>
                    )}
                    <Acciones p={p} onEditar={setFormulario} />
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
        title={formulario === 'nuevo' ? 'Nuevo proveedor' : 'Editar proveedor'}
      >
        {formulario !== null && (
          <ProveedorForm
            key={formulario === 'nuevo' ? 'nuevo' : formulario.id}
            {...(formulario === 'nuevo' ? {} : { proveedor: formulario })}
            onDone={() => setFormulario(null)}
          />
        )}
      </ResponsiveModal>
    </>
  );
}
