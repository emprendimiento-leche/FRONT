import { MapPin, Pencil, Plus, Power, PowerOff } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { Buscador } from '@/shared/components/Buscador';
import { CargarMas } from '@/shared/components/CargarMas';
import { ConfirmarDesactivacionDialog } from '@/shared/components/ConfirmarDesactivacion';
import { EstadoBadge } from '@/shared/components/EstadoBadge';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { FiltroSelect } from '@/shared/components/FiltroSelect';
import { MenuAcciones } from '@/shared/components/MenuAcciones';
import { PageHeader } from '@/shared/components/PageHeader';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { useDebouncedValue } from '@/shared/lib/debounce';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { DropdownMenuItem } from '@/shared/ui/dropdown-menu';
import type { ClienteResumen } from '../api/clientes';
import { normalizarBusqueda } from '../busqueda';
import { useActualizarCliente, useClientes } from '../hooks/useClientes';
import { ClienteForm } from './ClienteForm';
import { ContactoCliente } from './ContactoCliente';
import { DireccionesCliente } from './DireccionesCliente';
import { SaldoBadge } from './SaldoBadge';

function Acciones({
  c,
  onEditar,
  onDetalle,
}: {
  c: ClienteResumen;
  onEditar: (c: ClienteResumen) => void;
  onDetalle: (c: ClienteResumen) => void;
}) {
  const actualizar = useActualizarCliente();
  const [confirmando, setConfirmando] = useState(false);
  const cambiarActivo = (activo: boolean) =>
    actualizar.mutate({
      id: c.id,
      cambios: { activo },
      mensaje: activo ? 'Cliente activado' : 'Cliente desactivado',
    });
  return (
    <div className="flex items-center gap-1 whitespace-nowrap">
      <SoloRol
        roles={['admin', 'ventas']}
        fallback={
          <Button variant="ghost" size="sm" onClick={() => onDetalle(c)}>
            <MapPin aria-hidden /> Ver detalle
          </Button>
        }
      >
        <Button variant="ghost" size="sm" onClick={() => onEditar(c)}>
          <Pencil aria-hidden /> Editar
        </Button>
        <MenuAcciones label={`Más acciones de ${c.nombre}`}>
          <DropdownMenuItem onSelect={() => onDetalle(c)}>
            <MapPin aria-hidden /> Direcciones y pedidos
          </DropdownMenuItem>
          {c.activo ? (
            <DropdownMenuItem variant="destructive" onSelect={() => setConfirmando(true)}>
              <PowerOff aria-hidden /> Desactivar
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => cambiarActivo(true)}>
              <Power aria-hidden /> Activar
            </DropdownMenuItem>
          )}
        </MenuAcciones>
        <ConfirmarDesactivacionDialog
          entidad="el cliente"
          nombre={c.nombre}
          open={confirmando}
          onOpenChange={setConfirmando}
          onConfirm={() => cambiarActivo(false)}
        />
      </SoloRol>
    </div>
  );
}

const direccionDe = (c: ClienteResumen) =>
  [c.direccionPrincipal, c.distritoPrincipal].filter(Boolean).join(', ');

export function ClientesPage() {
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState<string | undefined>('activos');
  const [formulario, setFormulario] = useState<ClienteResumen | 'nuevo' | null>(null);
  const [detalle, setDetalle] = useState<ClienteResumen | null>(null);

  const q = normalizarBusqueda(useDebouncedValue(busqueda.trim(), 300));
  const query = useClientes({
    ...(q ? { q } : {}),
    ...(estado ? { activo: estado === 'activos' } : {}),
  });
  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);
  const hayFiltros = Boolean(q || estado);
  const sinDatos = !query.isPending && !query.isError && items.length === 0 && !hayFiltros;

  return (
    <>
      <PageHeader descripcion="Personas y negocios a quienes les vendes.">
        {!sinDatos && (
          <SoloRol roles={['admin', 'ventas']}>
            <Button onClick={() => setFormulario('nuevo')}>
              <Plus aria-hidden /> Nuevo cliente
            </Button>
          </SoloRol>
        )}
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        <Buscador
          value={busqueda}
          onChange={setBusqueda}
          placeholder="Nombre, teléfono o DNI/RUC"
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
          titulo={hayFiltros ? 'No hay clientes con esos filtros' : 'Aún no hay clientes'}
          descripcion={
            hayFiltros ? 'Prueba con otra búsqueda.' : 'Registra el primero para empezar.'
          }
        >
          {sinDatos && (
            <SoloRol roles={['admin', 'ventas']}>
              <Button onClick={() => setFormulario('nuevo')}>
                <Plus aria-hidden /> Nuevo cliente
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
                  {['Nombre', 'Documento', 'Teléfono', 'Dirección principal', 'Estado'].map((h) => (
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
                {items.map((c) => (
                  <tr key={c.id}>
                    <td className="px-3 py-2 font-medium">{c.nombre}</td>
                    <td className="px-3 py-2 font-mono text-xs whitespace-nowrap">
                      {c.documento ? `${c.documentoTipo} ${c.documento}` : '—'}
                    </td>
                    <td className="px-3 py-2">
                      {c.telefono ? (
                        <ContactoCliente nombre={c.nombre} telefono={c.telefono} />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-3 py-2">{direccionDe(c) || '—'}</td>
                    <td className="px-3 py-2">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <EstadoBadge activo={c.activo} />
                        <SaldoBadge saldo={c.saldo} />
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <Acciones c={c} onEditar={setFormulario} onDetalle={setDetalle} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {items.map((c) => (
              <li key={c.id}>
                <Card>
                  <CardContent className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium">{c.nombre}</p>
                        {c.documento && (
                          <p className="font-mono text-xs text-muted-foreground">
                            {c.documentoTipo} {c.documento}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <EstadoBadge activo={c.activo} />
                        <SaldoBadge saldo={c.saldo} />
                      </div>
                    </div>
                    <ContactoCliente nombre={c.nombre} telefono={c.telefono} />
                    {direccionDe(c) && (
                      <p className="flex items-start gap-2 text-sm text-muted-foreground">
                        <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> {direccionDe(c)}
                      </p>
                    )}
                    <Acciones c={c} onEditar={setFormulario} onDetalle={setDetalle} />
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
        title={formulario === 'nuevo' ? 'Nuevo cliente' : 'Editar cliente'}
      >
        {formulario !== null && (
          <ClienteForm
            key={formulario === 'nuevo' ? 'nuevo' : formulario.id}
            {...(formulario === 'nuevo' ? {} : { cliente: formulario })}
            onDone={() => setFormulario(null)}
          />
        )}
      </ResponsiveModal>
      <ResponsiveModal
        open={detalle !== null}
        onOpenChange={(o) => !o && setDetalle(null)}
        title={detalle?.nombre ?? 'Cliente'}
        description="Datos, direcciones y pedidos del cliente."
      >
        {detalle && <DireccionesCliente clienteId={detalle.id} />}
      </ResponsiveModal>
    </>
  );
}
