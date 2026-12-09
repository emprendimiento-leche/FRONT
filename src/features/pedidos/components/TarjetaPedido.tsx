import { type EstadoPedido, hoyLima } from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import { CalendarClock, GripVertical, Phone } from 'lucide-react';
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { EstadoPagoBadge } from '@/features/pagos/components/EstadoPagoBadge';
import { antiguedad, formatFechaNegocio } from '@/shared/lib/dates';
import { formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import type { PedidoTarjeta } from '../api/pedidos';
import { AccionesPedido } from './AccionesPedido';

type Props = {
  pedido: PedidoTarjeta;
  onCambiar?: (pedido: PedidoTarjeta, hacia: EstadoPedido) => void;
  disabled?: boolean;
  /** Asa de arrastre (solo escritorio). */
  asa?: { ref: Ref<HTMLButtonElement>; props: HTMLAttributes<HTMLButtonElement> };
  className?: string;
  /** Acciones extra del menú "⋯". */
  extras?: ReactNode;
};

function Compromiso({ fecha }: { fecha: string }) {
  const hoy = hoyLima();
  const clase =
    fecha < hoy
      ? 'font-semibold text-destructive'
      : fecha === hoy
        ? 'font-semibold text-foreground'
        : 'text-muted-foreground';
  const texto = fecha < hoy ? 'Vencido' : fecha === hoy ? 'Hoy' : formatFechaNegocio(fecha);
  return (
    <span className={cn('inline-flex items-center gap-1', clase)}>
      <CalendarClock className="size-3.5" aria-hidden />
      <span className="sr-only">Compromiso: </span>
      {texto}
      {fecha < hoy && <span className="font-normal"> ({formatFechaNegocio(fecha)})</span>}
    </span>
  );
}

export function TarjetaPedido({ pedido: p, onCambiar, disabled, asa, className, extras }: Props) {
  return (
    <article
      aria-label={`Pedido ${p.id}`}
      className={cn('space-y-2 rounded-lg border bg-card p-3 text-sm shadow-xs', className)}
    >
      <div className="flex items-center gap-1">
        {asa && (
          <button
            type="button"
            ref={asa.ref}
            aria-label={`Mover pedido ${p.id}`}
            className="-ml-1 flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
            {...asa.props}
          >
            <GripVertical className="size-4" aria-hidden />
          </button>
        )}
        <Link
          to="/ventas/pedidos/$id"
          params={{ id: String(p.id) }}
          className="rounded font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          #{p.id}
        </Link>
        <span className="ml-auto font-semibold tabular-nums">{formatSoles(p.total)}</span>
      </div>

      <div>
        <p className="font-medium">{p.clienteNombre ?? 'Sin cliente'}</p>
        {p.clienteTelefono && (
          <a
            href={`tel:${p.clienteTelefono}`}
            className="inline-flex min-h-11 items-center gap-1 text-primary underline md:min-h-6"
          >
            <Phone className="size-3.5" aria-hidden /> {p.clienteTelefono}
          </a>
        )}
      </div>

      <p className="line-clamp-2 text-muted-foreground">{p.resumen}</p>

      {p.estado !== 'cancelado' && (
        <p className="flex flex-wrap items-center gap-2 text-xs">
          <EstadoPagoBadge estado={p.estadoPago} />
          {p.saldo > 0 && (
            <span className="font-medium tabular-nums">Saldo {formatSoles(p.saldo)}</span>
          )}
        </p>
      )}

      <p className="flex flex-wrap items-center justify-between gap-x-3 text-xs">
        {p.fechaCompromiso ? <Compromiso fecha={p.fechaCompromiso} /> : <span />}
        <span className="text-muted-foreground">{antiguedad(p.createdAt)}</span>
      </p>

      {onCambiar && (
        <AccionesPedido
          id={p.id}
          desde={p.estado}
          siguientes={p.siguientes}
          disabled={disabled}
          onCambiar={(h) => onCambiar(p, h)}
          {...(extras ? { extras } : {})}
        />
      )}
    </article>
  );
}
