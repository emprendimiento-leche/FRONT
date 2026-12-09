import { ESTADO_LABEL, type EstadoPedido, listaPedidos } from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import { ChevronDown, Phone } from 'lucide-react';
import { useId, useState } from 'react';
import { BotonWhatsApp } from '@/features/whatsapp/components/BotonWhatsApp';
import type { PedidoWhatsApp } from '@/features/whatsapp/lib/mensaje';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { antiguedad, diasDesde, formatFecha } from '@/shared/lib/dates';
import { formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import { Card, CardContent } from '@/shared/ui/card';
import type { GrupoCobranza } from '../api/pagos';
import { useCobranzas } from '../hooks/usePagos';

/** Desde cuántos días un saldo se marca como atrasado. */
const DIAS_ATRASO = 15;

export function CobranzasPage() {
  const query = useCobranzas();
  const grupos = query.data ?? [];
  const total = grupos.reduce((t, g) => t + g.saldoTotal, 0);

  return (
    <>
      <PageHeader descripcion="Clientes con saldo pendiente, del que más debe al que menos." />
      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : grupos.length === 0 ? (
        <EstadoVacio
          titulo="No hay saldos por cobrar"
          descripcion="Los pedidos con saldo pendiente aparecerán aquí."
        />
      ) : (
        <>
          <Card className="mb-4">
            <CardContent>
              <p className="text-sm text-muted-foreground">Total por cobrar</p>
              <p className="text-3xl font-semibold tabular-nums" data-testid="total-cobrar">
                {formatSoles(total)}
              </p>
              <p className="text-sm text-muted-foreground">
                {grupos.length} {grupos.length === 1 ? 'cliente' : 'clientes'}
              </p>
            </CardContent>
          </Card>
          <ul className="space-y-3">
            {grupos.map((g) => (
              <li key={g.clienteId}>
                <Grupo grupo={g} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function Grupo({ grupo: g }: { grupo: GrupoCobranza }) {
  const [abierto, setAbierto] = useState(false);
  const panelId = useId();
  // Un solo mensaje por cliente con el saldo total; `{pedidos}` redacta la lista ("tus pedidos #1 y #2").
  const aviso: PedidoWhatsApp = {
    numero: g.pedidos[0]?.id ?? '',
    pedidos: listaPedidos(g.pedidos.map((p) => p.id)),
    clienteNombre: g.nombre,
    clienteTelefono: g.telefono,
    resumen: '',
    total: g.saldoTotal,
    saldo: g.saldoTotal,
    fechaCompromiso: null,
    token: null,
  };
  return (
    <Card className="gap-0 py-0">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={panelId}
        onClick={() => setAbierto((a) => !a)}
        className="flex min-h-16 w-full items-center gap-3 rounded-t-xl px-4 py-3 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{g.nombre}</span>
          <span className="block text-xs text-muted-foreground">
            {g.pedidosCount} {g.pedidosCount === 1 ? 'pedido' : 'pedidos'} · el más antiguo,{' '}
            {antiguedad(g.masAntiguoAt)}
          </span>
        </span>
        <span className="text-lg font-semibold text-destructive tabular-nums">
          {formatSoles(g.saldoTotal)}
        </span>
        <ChevronDown
          className={cn('size-5 shrink-0 transition-transform', abierto && 'rotate-180')}
          aria-hidden
        />
      </button>
      {g.telefono && (
        <a
          href={`tel:${g.telefono}`}
          className="mx-4 mb-2 flex min-h-11 w-fit items-center gap-2 text-sm text-primary underline"
        >
          <Phone className="size-4" aria-hidden /> {g.telefono}
        </a>
      )}
      <div className="mx-4 mb-3">
        <BotonWhatsApp pedido={aviso} clave="wa_cobro" outline>
          Recordar pago
        </BotonWhatsApp>
      </div>
      <div id={panelId} hidden={!abierto} className="border-t">
        <ul className="divide-y">
          {[...g.pedidos]
            .sort((a, b) => a.fecha.localeCompare(b.fecha))
            .map((p) => {
              const atrasado = diasDesde(p.fecha) > DIAS_ATRASO;
              return (
                <li key={p.id}>
                  <Link
                    to="/ventas/pedidos/$id"
                    params={{ id: String(p.id) }}
                    className="flex min-h-14 items-center justify-between gap-3 px-4 py-2 text-sm outline-none hover:bg-accent focus-visible:bg-accent"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold text-primary underline">
                        #{p.id} <span className="sr-only">Ver pedido y cobrar</span>
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {formatFecha(p.fecha)} ·{' '}
                        {ESTADO_LABEL[p.estado as EstadoPedido] ?? p.estado}
                        {' · '}
                        <span className={cn(atrasado && 'font-semibold text-destructive')}>
                          {atrasado && <span className="sr-only">Atrasado: </span>}
                          {antiguedad(p.fecha)}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 text-right whitespace-nowrap tabular-nums">
                      <span className="block font-semibold">{formatSoles(p.saldo)}</span>
                      <span className="block text-xs text-muted-foreground">
                        de {formatSoles(p.total)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
        </ul>
      </div>
    </Card>
  );
}
