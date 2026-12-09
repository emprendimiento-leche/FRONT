import { METODO_PAGO_LABEL, type MetodoPago, type TipoPago } from '@leche/back/contract';
import { Banknote, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import type { PedidoDetalle } from '@/features/pedidos/api/pedidos';
import { formatFecha } from '@/shared/lib/dates';
import { formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { AnularPagoDialog } from './AnularPagoDialog';
import { EstadoPagoBadge } from './EstadoPagoBadge';
import { PagoDialog } from './PagoDialog';

/** Sección "Pagos" del detalle: resumen, acciones y lista de pagos y devoluciones. */
export function PagosCard({ pedido: p }: { pedido: PedidoDetalle }) {
  const [dialogo, setDialogo] = useState<TipoPago | null>(null);
  const [anulando, setAnulando] = useState<number | null>(null);
  const cancelado = p.estado === 'cancelado';
  const puedePagar = p.saldo > 0 && !cancelado;
  const puedeDevolver = p.totalPagado > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          Pagos
          {!cancelado && <EstadoPagoBadge estado={p.estadoPago} className="ml-auto" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="grid grid-cols-3 gap-2 text-sm tabular-nums">
          <Dato etiqueta="Total" valor={formatSoles(p.total)} />
          <Dato etiqueta="Pagado" valor={formatSoles(p.totalPagado)} />
          <Dato etiqueta="Saldo" valor={formatSoles(p.saldo)} destacado={p.saldo > 0} />
        </dl>

        {(puedePagar || puedeDevolver) && (
          <SoloRol roles={['admin', 'ventas']}>
            <div className="flex flex-wrap gap-2">
              {puedePagar && (
                <Button onClick={() => setDialogo('pago')}>
                  <Banknote aria-hidden /> Registrar pago
                </Button>
              )}
              {puedeDevolver && (
                <Button variant="outline" onClick={() => setDialogo('devolucion')}>
                  <Undo2 aria-hidden /> Registrar devolución
                </Button>
              )}
            </div>
          </SoloRol>
        )}

        {p.pagos.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aún no hay pagos registrados.</p>
        ) : (
          <ul aria-label="Pagos y devoluciones" className="divide-y">
            {p.pagos.map((g) => {
              const devolucion = g.tipo === 'devolucion';
              return (
                <li key={g.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0 space-y-0.5">
                    <p className={cn('font-medium', g.anulado && 'line-through')}>
                      {METODO_PAGO_LABEL[g.metodo as MetodoPago] ?? g.metodo}
                      {devolucion && <span className="text-muted-foreground"> · Devolución</span>}
                    </p>
                    {g.referencia && (
                      <p className={cn('text-muted-foreground', g.anulado && 'line-through')}>
                        Op. {g.referencia}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {g.usuarioNombre} · {formatFecha(g.createdAt)}
                    </p>
                    {g.anulado && (
                      <p className="text-xs text-destructive">
                        Anulado{g.anuladoPorNombre && ` por ${g.anuladoPorNombre}`}
                        {g.anuladoAt && ` · ${formatFecha(g.anuladoAt)}`}
                        {g.motivoAnulacion && `: ${g.motivoAnulacion}`}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <p
                      className={cn(
                        'font-semibold tabular-nums',
                        g.anulado && 'text-muted-foreground line-through',
                      )}
                    >
                      {devolucion ? '−' : ''}
                      {formatSoles(g.monto)}
                    </p>
                    {!g.anulado && (
                      <SoloRol roles={['admin']}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          aria-label={`Anular pago de ${formatSoles(g.monto)}`}
                          onClick={() => setAnulando(g.id)}
                        >
                          Anular
                        </Button>
                      </SoloRol>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      <PagoDialog
        open={dialogo !== null}
        onOpenChange={(o) => !o && setDialogo(null)}
        tipo={dialogo ?? 'pago'}
        pedido={p}
      />
      <AnularPagoDialog pagoId={anulando} onClose={() => setAnulando(null)} />
    </Card>
  );
}

function Dato({
  etiqueta,
  valor,
  destacado,
}: {
  etiqueta: string;
  valor: string;
  destacado?: boolean;
}) {
  return (
    <div className="rounded-md bg-muted px-3 py-2">
      <dt className="text-xs text-muted-foreground">{etiqueta}</dt>
      <dd className={cn('text-base font-semibold', destacado && 'text-destructive')}>{valor}</dd>
    </div>
  );
}
