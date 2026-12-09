import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  ESTADO_LABEL,
  type EstadoPedido,
  plantillaPara,
  type TipoEntrega,
} from '@leche/back/contract';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { Plus, RefreshCw } from 'lucide-react';
import { type ComponentProps, useMemo, useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { useMe } from '@/features/auth/hooks/useMe';
import { BotonWhatsApp } from '@/features/whatsapp/components/BotonWhatsApp';
import { whatsappDeTarjeta } from '@/features/whatsapp/lib/pedido';
import { EstadoError, EstadoVacio } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { useEsEscritorio } from '@/shared/lib/useMediaQuery';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { Label } from '@/shared/ui/label';
import { Skeleton } from '@/shared/ui/skeleton';
import type { PedidoTarjeta } from '../api/pedidos';
import { useCambioEstado } from '../hooks/useCambioEstado';
import { useTablero } from '../hooks/usePedidos';
import { TarjetaPedido } from './TarjetaPedido';

type TipoTablero = Extract<TipoEntrega, 'despacho' | 'retiro'>;

/** Columnas por estado según el flujo de cada tipo de entrega. */
export const COLUMNAS: Record<TipoTablero, EstadoPedido[]> = {
  despacho: ['pendiente', 'confirmado', 'preparado', 'enviado', 'entregado'],
  retiro: ['pendiente', 'confirmado', 'preparado', 'listo_retiro', 'retirado'],
};

const tituloColumna = (e: EstadoPedido) =>
  e === 'entregado' || e === 'retirado'
    ? `${ESTADO_LABEL[e]} hoy`
    : e === 'cancelado'
      ? 'Cancelados hoy'
      : ESTADO_LABEL[e];

const TIPOS: { value: TipoTablero; label: string }[] = [
  { value: 'despacho', label: 'Despacho' },
  { value: 'retiro', label: 'Retiro' },
];

export function TableroPage() {
  const { tipo } = useSearch({ from: '/ventas/tablero' });
  const navigate = useNavigate({ from: '/ventas/tablero' });
  const escritorio = useEsEscritorio();
  const query = useTablero();
  const cambio = useCambioEstado();
  const [conCancelados, setConCancelados] = useState(false);
  const [movil, setMovil] = useState<EstadoPedido>('pendiente');
  const [arrastrando, setArrastrando] = useState<PedidoTarjeta | null>(null);

  const columnas = useMemo(
    () => (conCancelados ? [...COLUMNAS[tipo], 'cancelado' as const] : COLUMNAS[tipo]),
    [tipo, conCancelados],
  );
  const porEstado = useMemo(() => {
    const m = new Map<EstadoPedido, PedidoTarjeta[]>();
    for (const p of query.data ?? []) {
      if (p.tipo !== tipo) continue;
      m.set(p.estado, [...(m.get(p.estado) ?? []), p]);
    }
    return m;
  }, [query.data, tipo]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  );

  const cambiar = (p: PedidoTarjeta, hacia: EstadoPedido) =>
    cambio.solicitar(
      {
        id: p.id,
        tipo: p.tipo,
        estado: p.estado,
        total: p.total,
        totalPagado: p.totalPagado,
        whatsapp: whatsappDeTarjeta(p),
      },
      hacia,
    );

  const columnaMovil = columnas.includes(movil) ? movil : 'pendiente';

  return (
    <>
      <PageHeader descripcion="Pedidos abiertos y los finalizados hoy. Se actualiza solo cada 20 s.">
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            <RefreshCw className={cn(query.isFetching && 'animate-spin')} aria-hidden /> Recargar
          </Button>
          <SoloRol roles={['admin', 'ventas']}>
            <Button asChild>
              <Link to="/ventas/nueva">
                <Plus aria-hidden /> Nueva venta
              </Link>
            </Button>
          </SoloRol>
        </div>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <fieldset className="grid w-full grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:w-72">
          <legend className="sr-only">Tipo de entrega</legend>
          {TIPOS.map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={tipo === t.value}
              onClick={() => void navigate({ search: { tipo: t.value }, replace: true })}
              className={cn(
                'min-h-11 rounded-md px-4 text-sm font-medium text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                tipo === t.value && 'bg-background text-foreground shadow-sm',
              )}
            >
              {t.label}
            </button>
          ))}
        </fieldset>
        <div className="flex min-h-11 items-center gap-2">
          <Checkbox
            id="ver-cancelados"
            checked={conCancelados}
            onCheckedChange={(c) => setConCancelados(c === true)}
          />
          <Label htmlFor="ver-cancelados" className="min-h-11 flex-1 cursor-pointer">
            Ver cancelados de hoy
          </Label>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {cambio.mensaje}
      </p>

      {query.isPending ? (
        <div className="grid gap-3 md:grid-cols-5" aria-busy="true">
          {COLUMNAS[tipo].map((e) => (
            <Skeleton key={e} className="h-48 w-full" />
          ))}
        </div>
      ) : query.isError && !query.data ? (
        <EstadoError error={query.error} onRetry={() => void query.refetch()} />
      ) : escritorio ? (
        <DndContext
          sensors={sensors}
          onDragStart={(e) =>
            setArrastrando((e.active.data.current?.pedido as PedidoTarjeta) ?? null)
          }
          onDragCancel={() => setArrastrando(null)}
          onDragEnd={(e) => {
            const p = e.active.data.current?.pedido as PedidoTarjeta | undefined;
            const hacia = e.over?.id as EstadoPedido | undefined;
            setArrastrando(null);
            if (p && hacia && hacia !== p.estado && p.siguientes.includes(hacia)) cambiar(p, hacia);
          }}
        >
          <div className="grid auto-cols-[minmax(10.5rem,1fr)] grid-flow-col gap-3 overflow-x-auto pb-2">
            {columnas.map((e) => (
              <Columna
                key={e}
                estado={e}
                pedidos={porEstado.get(e) ?? []}
                arrastrando={arrastrando}
                onCambiar={cambiar}
                disabled={cambio.enCurso}
              />
            ))}
          </div>
          <DragOverlay>
            {arrastrando && <TarjetaPedido pedido={arrastrando} className="shadow-lg" />}
          </DragOverlay>
        </DndContext>
      ) : (
        <div>
          <div
            role="tablist"
            aria-label="Estado de los pedidos"
            className="mb-3 flex flex-wrap gap-2"
          >
            {columnas.map((e) => {
              const n = porEstado.get(e)?.length ?? 0;
              const activa = columnaMovil === e;
              return (
                <button
                  key={e}
                  type="button"
                  role="tab"
                  id={`tab-${e}`}
                  aria-selected={activa}
                  aria-controls="panel-estado"
                  onClick={() => setMovil(e)}
                  className={cn(
                    'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                    activa
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'bg-card text-foreground',
                  )}
                >
                  {tituloColumna(e)}
                  <span className="rounded-full bg-background/20 px-1.5 text-xs tabular-nums">
                    {n}
                  </span>
                </button>
              );
            })}
          </div>
          <div
            role="tabpanel"
            id="panel-estado"
            aria-labelledby={`tab-${columnaMovil}`}
            className="space-y-3"
          >
            {(porEstado.get(columnaMovil) ?? []).length === 0 ? (
              <EstadoVacio titulo={`Sin pedidos en ${tituloColumna(columnaMovil).toLowerCase()}`} />
            ) : (
              (porEstado.get(columnaMovil) ?? []).map((p) => (
                <TarjetaTablero
                  key={p.id}
                  pedido={p}
                  onCambiar={cambiar}
                  disabled={cambio.enCurso}
                />
              ))
            )}
          </div>
        </div>
      )}
      {cambio.dialogos}
    </>
  );
}

/** Tarjeta del tablero con "Avisar por WhatsApp" en su menú (no para bodega ni sin plantilla). */
function TarjetaTablero(props: ComponentProps<typeof TarjetaPedido>) {
  const { data: me } = useMe();
  const clave = plantillaPara(props.pedido.estado);
  const extras =
    clave && me && me.rol !== 'bodega' ? (
      <BotonWhatsApp variante="item" pedido={whatsappDeTarjeta(props.pedido)} clave={clave} />
    ) : undefined;
  return <TarjetaPedido {...props} {...(extras ? { extras } : {})} />;
}

function Columna({
  estado,
  pedidos,
  arrastrando,
  onCambiar,
  disabled,
}: {
  estado: EstadoPedido;
  pedidos: PedidoTarjeta[];
  arrastrando: PedidoTarjeta | null;
  onCambiar: (p: PedidoTarjeta, hacia: EstadoPedido) => void;
  disabled: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: estado });
  const valida = arrastrando?.siguientes.includes(estado) ?? false;
  const atenuada = arrastrando !== null && arrastrando.estado !== estado && !valida;
  return (
    <section
      ref={setNodeRef}
      aria-label={tituloColumna(estado)}
      className={cn(
        'flex min-h-48 min-w-0 flex-col gap-2 rounded-lg bg-muted p-2 transition-opacity',
        atenuada && 'opacity-40',
        valida && 'ring-2 ring-primary/40',
        isOver && valida && 'bg-accent ring-primary',
      )}
    >
      <h2 className="flex items-center justify-between px-1 text-sm font-semibold">
        {tituloColumna(estado)}
        <span className="rounded-full bg-background px-2 text-xs tabular-nums">
          {pedidos.length}
        </span>
      </h2>
      {pedidos.length === 0 && (
        <p className="px-1 py-4 text-center text-xs text-muted-foreground">Sin pedidos</p>
      )}
      {pedidos.map((p) => (
        <TarjetaArrastrable key={p.id} pedido={p} onCambiar={onCambiar} disabled={disabled} />
      ))}
    </section>
  );
}

function TarjetaArrastrable({
  pedido,
  onCambiar,
  disabled,
}: {
  pedido: PedidoTarjeta;
  onCambiar: (p: PedidoTarjeta, hacia: EstadoPedido) => void;
  disabled: boolean;
}) {
  const { setActivatorNodeRef, setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: pedido.id,
    data: { pedido },
    disabled: pedido.siguientes.length === 0,
  });
  return (
    <div ref={setNodeRef} className={cn(isDragging && 'opacity-40')}>
      <TarjetaTablero
        pedido={pedido}
        onCambiar={onCambiar}
        disabled={disabled}
        {...(pedido.siguientes.length > 0
          ? { asa: { ref: setActivatorNodeRef, props: { ...attributes, ...listeners } } }
          : {})}
      />
    </div>
  );
}
