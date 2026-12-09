import {
  ESTADO_LABEL,
  ESTADOS_PEDIDO,
  type EstadoPago,
  type EstadoPedido,
  type TipoEntrega,
} from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { EstadoPagoBadge } from '@/features/pagos/components/EstadoPagoBadge';
import { Buscador } from '@/shared/components/Buscador';
import { CargarMas } from '@/shared/components/CargarMas';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { FiltroSelect } from '@/shared/components/FiltroSelect';
import { PageHeader } from '@/shared/components/PageHeader';
import { formatFecha, formatFechaNegocio } from '@/shared/lib/dates';
import { useDebouncedValue } from '@/shared/lib/debounce';
import { formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import type { PedidoFiltros } from '../api/pedidos';
import { usePedidos } from '../hooks/usePedidos';
import { EstadoPedidoBadge } from './EstadoPedidoBadge';

const TIPO_LABEL: Record<TipoEntrega, string> = {
  despacho: 'Despacho',
  retiro: 'Retiro',
  mostrador: 'Mostrador',
};

/** Filtro de pago: los tres estados y "Por cobrar" (pendiente + parcial). */
const FILTRO_PAGO: Record<string, { label: string; estados: EstadoPago[] }> = {
  por_cobrar: { label: 'Por cobrar', estados: ['pendiente', 'parcial'] },
  pendiente: { label: 'Pago pendiente', estados: ['pendiente'] },
  parcial: { label: 'Pago parcial', estados: ['parcial'] },
  pagado: { label: 'Pagado', estados: ['pagado'] },
};

export function PedidosPage() {
  const [busqueda, setBusqueda] = useState('');
  const [estados, setEstados] = useState<EstadoPedido[]>([]);
  const [tipo, setTipo] = useState<string | undefined>();
  const [pago, setPago] = useState<string | undefined>();
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const q = useDebouncedValue(busqueda.trim(), 300);
  const filtros: PedidoFiltros = {
    ...(q ? { q } : {}),
    ...(estados.length ? { estados } : {}),
    ...(tipo ? { tipo: tipo as TipoEntrega } : {}),
    ...(pago && FILTRO_PAGO[pago] ? { estadoPago: FILTRO_PAGO[pago].estados } : {}),
    ...(desde ? { desde } : {}),
    ...(hasta ? { hasta } : {}),
  };
  const hayFiltros = Object.keys(filtros).length > 0;
  const query = usePedidos(filtros);
  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);
  const sinDatos = !query.isPending && !query.isError && items.length === 0 && !hayFiltros;

  const alternar = (e: EstadoPedido) =>
    setEstados((act) => (act.includes(e) ? act.filter((x) => x !== e) : [...act, e]));

  return (
    <>
      <PageHeader descripcion="Todos los pedidos, con filtros.">
        {!sinDatos && (
          <SoloRol roles={['admin', 'ventas']}>
            <Button asChild>
              <Link to="/ventas/pedidos/nuevo">
                <Plus aria-hidden /> Nuevo pedido
              </Link>
            </Button>
          </SoloRol>
        )}
      </PageHeader>

      <div className="mb-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          <Buscador
            value={busqueda}
            onChange={setBusqueda}
            placeholder="Buscar por número o cliente"
          />
          <FiltroSelect
            label="Filtrar por tipo"
            todosLabel="Todos los tipos"
            value={tipo}
            onChange={setTipo}
            options={(['despacho', 'retiro', 'mostrador'] as const).map((t) => ({
              value: t,
              label: TIPO_LABEL[t],
            }))}
            className="w-full sm:w-44"
          />
          <FiltroSelect
            label="Filtrar por pago"
            todosLabel="Todos los pagos"
            value={pago}
            onChange={setPago}
            options={Object.entries(FILTRO_PAGO).map(([value, { label }]) => ({ value, label }))}
            className="w-full sm:w-44"
          />
          <div className="flex items-center gap-2 text-sm">
            <Label htmlFor="f-desde" className="text-muted-foreground">
              Desde
            </Label>
            <Input
              id="f-desde"
              type="date"
              value={desde}
              max={hasta || undefined}
              onChange={(e) => setDesde(e.target.value)}
              className="w-auto"
            />
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Label htmlFor="f-hasta" className="text-muted-foreground">
              Hasta
            </Label>
            <Input
              id="f-hasta"
              type="date"
              value={hasta}
              min={desde || undefined}
              onChange={(e) => setHasta(e.target.value)}
              className="w-auto"
            />
          </div>
        </div>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Filtrar por estado</legend>
          {ESTADOS_PEDIDO.map((e) => (
            <button
              key={e}
              type="button"
              aria-pressed={estados.includes(e)}
              onClick={() => alternar(e)}
              className={cn(
                'min-h-11 rounded-full border px-4 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                estados.includes(e)
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'bg-card text-foreground',
              )}
            >
              {ESTADO_LABEL[e]}
            </button>
          ))}
        </fieldset>
      </div>

      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : items.length === 0 ? (
        <EstadoVacio
          titulo={hayFiltros ? 'No hay pedidos con esos filtros' : 'Aún no hay pedidos'}
          descripcion={
            hayFiltros ? 'Prueba con otros filtros.' : 'Registra el primero para empezar.'
          }
        >
          {sinDatos && (
            <SoloRol roles={['admin', 'ventas']}>
              <Button asChild>
                <Link to="/ventas/pedidos/nuevo">
                  <Plus aria-hidden /> Nuevo pedido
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
                  {['N.º', 'Cliente', 'Tipo', 'Estado', 'Pago', 'Compromiso', 'Creado'].map((h) => (
                    <th key={h} scope="col" className="px-3 py-3 font-medium">
                      {h}
                    </th>
                  ))}
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2">
                      <Link
                        to="/ventas/pedidos/$id"
                        params={{ id: String(p.id) }}
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        #{p.id}
                      </Link>
                    </td>
                    <td className="px-3 py-2">
                      <p className="font-medium">{p.clienteNombre ?? '—'}</p>
                      <p className="max-w-xs truncate text-xs text-muted-foreground">{p.resumen}</p>
                    </td>
                    <td className="px-3 py-2">{TIPO_LABEL[p.tipo]}</td>
                    <td className="px-3 py-2">
                      <EstadoPedidoBadge estado={p.estado} />
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {p.estado === 'cancelado' ? (
                        '—'
                      ) : (
                        <span className="inline-flex items-center gap-2">
                          <EstadoPagoBadge estado={p.estadoPago} />
                          {p.saldo > 0 && (
                            <span className="text-xs tabular-nums">{formatSoles(p.saldo)}</span>
                          )}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {p.fechaCompromiso ? formatFechaNegocio(p.fechaCompromiso) : '—'}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">{formatFecha(p.createdAt)}</td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {formatSoles(p.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {items.map((p) => (
              <li key={p.id}>
                <Link to="/ventas/pedidos/$id" params={{ id: String(p.id) }} className="block">
                  <Card>
                    <CardContent className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold">
                          #{p.id} · {p.clienteNombre ?? 'Sin cliente'}
                        </p>
                        <EstadoPedidoBadge estado={p.estado} />
                      </div>
                      {p.estado !== 'cancelado' && (
                        <p className="flex items-center gap-2 text-xs">
                          <EstadoPagoBadge estado={p.estadoPago} />
                          {p.saldo > 0 && (
                            <span className="font-medium tabular-nums">
                              Saldo {formatSoles(p.saldo)}
                            </span>
                          )}
                        </p>
                      )}
                      <p className="line-clamp-2 text-sm text-muted-foreground">{p.resumen}</p>
                      <p className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          {TIPO_LABEL[p.tipo]} · {formatFecha(p.createdAt)}
                        </span>
                        <span className="font-semibold tabular-nums">{formatSoles(p.total)}</span>
                      </p>
                    </CardContent>
                  </Card>
                </Link>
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
