import { ESTADO_LABEL, formatCantidad, plantillaPara } from '@leche/back/contract';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft, Link2, MapPin, Pencil, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { MargenCard } from '@/features/pagos/components/MargenCard';
import { PagosCard } from '@/features/pagos/components/PagosCard';
import { BotonWhatsApp } from '@/features/whatsapp/components/BotonWhatsApp';
import { enlaceSeguimiento } from '@/features/whatsapp/lib/mensaje';
import { whatsappDeDetalle } from '@/features/whatsapp/lib/pedido';
import { EstadoError, ListaSkeleton } from '@/shared/components/Estados';
import { formatFecha, formatFechaNegocio } from '@/shared/lib/dates';
import { formatSoles } from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import type { PedidoDetalle } from '../api/pedidos';
import { useCambioEstado } from '../hooks/useCambioEstado';
import { usePedido } from '../hooks/usePedidos';
import { AccionesPedido } from './AccionesPedido';
import { EstadoPedidoBadge } from './EstadoPedidoBadge';

const TIPO_LABEL = { despacho: 'Despacho', retiro: 'Retiro', mostrador: 'Mostrador' } as const;

export function PedidoDetallePage() {
  const { id } = useParams({ from: '/ventas/pedidos/$id/' });
  const query = usePedido(Number(id));
  return (
    <>
      <Button variant="ghost" size="sm" asChild className="mb-2 -ml-3">
        <Link to="/ventas/pedidos">
          <ArrowLeft aria-hidden /> Pedidos
        </Link>
      </Button>
      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <Detalle pedido={query.data} />
      )}
    </>
  );
}

function Detalle({ pedido: p }: { pedido: PedidoDetalle }) {
  const cambio = useCambioEstado();
  const whatsapp = whatsappDeDetalle(p);
  const claveEstado = plantillaPara(p.estado);
  const copiarEnlace = async () => {
    try {
      await navigator.clipboard.writeText(enlaceSeguimiento(p.tokenSeguimiento));
      toast.success('Enlace copiado');
    } catch {
      toast.error('No se pudo copiar el enlace');
    }
  };
  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight">
            Pedido #{p.id} <EstadoPedidoBadge estado={p.estado} />
          </h1>
          <p className="text-sm text-muted-foreground">
            {TIPO_LABEL[p.tipoEntrega]} · creado el {formatFecha(p.createdAt)}
            {p.fechaCompromiso && <> · compromiso {formatFechaNegocio(p.fechaCompromiso)}</>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AccionesPedido
            id={p.id}
            desde={p.estado}
            siguientes={p.siguientes}
            disabled={cambio.enCurso}
            onCambiar={(h) =>
              cambio.solicitar(
                {
                  id: p.id,
                  tipo: p.tipoEntrega,
                  estado: p.estado,
                  total: p.total,
                  totalPagado: p.totalPagado,
                  whatsapp,
                },
                h,
              )
            }
          />
          {p.estado === 'pendiente' && (
            <SoloRol roles={['admin', 'ventas']}>
              <Button variant="outline" size="sm" asChild>
                <Link to="/ventas/pedidos/$id/editar" params={{ id: String(p.id) }}>
                  <Pencil aria-hidden /> Editar
                </Link>
              </Button>
            </SoloRol>
          )}
        </div>
      </header>
      <p className="sr-only" aria-live="polite">
        {cambio.mensaje}
      </p>

      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{p.clienteNombre ?? 'Sin cliente'}</p>
              {p.clienteTelefono && (
                <a
                  href={`tel:${p.clienteTelefono}`}
                  className="flex min-h-11 items-center gap-2 text-primary underline"
                >
                  <Phone className="size-4" aria-hidden /> {p.clienteTelefono}
                </a>
              )}
              {p.direccionEntrega && (
                <p className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> {p.direccionEntrega}
                </p>
              )}
              {p.notas && <p className="pt-2 whitespace-pre-line">{p.notas}</p>}
              <SoloRol roles={['admin', 'ventas']}>
                <div className="flex flex-wrap items-start gap-2 border-t pt-3">
                  {claveEstado && <BotonWhatsApp pedido={whatsapp} clave={claveEstado} outline />}
                  {p.saldo > 0 && p.estado !== 'cancelado' && (
                    <BotonWhatsApp pedido={whatsapp} clave="wa_cobro" outline>
                      Recordar pago
                    </BotonWhatsApp>
                  )}
                  <Button variant="outline" onClick={() => void copiarEnlace()}>
                    <Link2 aria-hidden /> Copiar enlace de seguimiento
                  </Button>
                </div>
              </SoloRol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Productos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="divide-y">
                {p.items.map((i) => (
                  <li key={i.id} className="space-y-1 py-2 first:pt-0">
                    <div className="flex justify-between gap-3">
                      <p className="min-w-0">
                        <span className="font-medium">{i.nombreProducto}</span>
                        <span className="block text-sm text-muted-foreground tabular-nums">
                          {formatCantidad(i.cantidad, i.unidad)} × {formatSoles(i.precioUnitario)}
                          {i.descuento > 0 && ` − ${formatSoles(i.descuento)}`}
                        </span>
                      </p>
                      <p className="font-semibold tabular-nums">{formatSoles(i.subtotal)}</p>
                    </div>
                    {i.lotes.length > 0 && (
                      <ul
                        aria-label={`Lotes de ${i.nombreProducto}`}
                        className="space-y-0.5 text-xs text-muted-foreground"
                      >
                        {i.lotes.map((l) => (
                          <li key={`${l.loteId}-${l.cantidad}`}>
                            Lote <span className="font-mono">{l.codigoLote}</span> ·{' '}
                            {formatCantidad(l.cantidad, i.unidad)}
                            {l.fechaVencimiento &&
                              ` · vence ${formatFechaNegocio(l.fechaVencimiento)}`}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <dl className="space-y-1 border-t pt-3 text-sm tabular-nums">
                <Fila etiqueta="Subtotal" valor={formatSoles(p.subtotal)} />
                {p.descuento > 0 && (
                  <Fila etiqueta="Descuento" valor={`−${formatSoles(p.descuento)}`} />
                )}
                {p.tipoEntrega === 'despacho' && (
                  <Fila etiqueta="Envío" valor={formatSoles(p.costoEnvio)} />
                )}
                <div className="flex justify-between pt-1 text-base font-semibold">
                  <dt>Total</dt>
                  <dd>{formatSoles(p.total)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <PagosCard pedido={p} />
          <MargenCard pedido={p} />
        </div>

        <Card className="self-start">
          <CardHeader>
            <CardTitle className="text-base">Historial</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="relative space-y-4 border-l pl-5">
              {p.eventos.map((e) => (
                <li key={e.id} className="relative">
                  <span
                    className="absolute top-1.5 -left-[1.58rem] size-2.5 rounded-full bg-primary"
                    aria-hidden
                  />
                  <p className="text-sm font-medium">{ESTADO_LABEL[e.estadoNuevo]}</p>
                  <p className="text-xs text-muted-foreground">
                    {e.usuarioNombre} · {formatFecha(e.createdAt)}
                  </p>
                  {e.nota && <p className="mt-1 text-sm">{e.nota}</p>}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
      {cambio.dialogos}
    </div>
  );
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{etiqueta}</dt>
      <dd>{valor}</dd>
    </div>
  );
}
