import type { EstadoPedido } from '@leche/back/contract';
import { useQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';
import { Check, Phone, XCircle } from 'lucide-react';
import { ApiError } from '@/shared/api/client';
import { qk } from '@/shared/api/keys';
import { formatFecha, formatFechaNegocio } from '@/shared/lib/dates';
import { NOMBRE_APP } from '@/shared/lib/marca';
import { formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import { Skeleton } from '@/shared/ui/skeleton';
import { fetchSeguimiento, type Seguimiento } from '../api/seguimiento';
import { PASO_LABEL, pasosDe } from '../lib/pasos';

const REFRESCO_MS = 60_000;

export function SeguimientoPage() {
  const { token } = useParams({ from: '/seguimiento/$token' });
  const query = useQuery({
    queryKey: qk.seguimiento(token),
    queryFn: () => fetchSeguimiento(token),
    // Solo mientras la pestaña está visible (no se refresca en segundo plano).
    refetchInterval: REFRESCO_MS,
    refetchIntervalInBackground: false,
    retry: (n, err) => !(err instanceof ApiError && err.status < 500) && n < 2,
  });
  const noEncontrado = query.error instanceof ApiError && query.error.status === 404;

  return (
    <div className="min-h-dvh bg-muted/40">
      <title>Seguimiento de tu pedido</title>
      <meta name="robots" content="noindex" />
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 p-4 pb-8">
        <header className="pt-2 text-center">
          <p className="text-lg font-semibold tracking-tight text-primary">
            {query.data?.negocio.nombre || NOMBRE_APP}
          </p>
        </header>

        {query.isPending ? (
          <output aria-busy="true" aria-label="Cargando" className="block space-y-3">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-64 w-full" />
          </output>
        ) : noEncontrado ? (
          <p
            role="alert"
            className="rounded-lg border bg-card p-6 text-center text-base font-medium"
          >
            No encontramos este pedido. Revisa el enlace o consulta al negocio
          </p>
        ) : query.isError ? (
          <div role="alert" className="space-y-3 rounded-lg border bg-card p-6 text-center">
            <p className="font-medium">
              No pudimos cargar tu pedido. Intenta de nuevo en un momento
            </p>
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="min-h-11 rounded-md border px-4 text-sm font-medium"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <Contenido s={query.data} />
        )}
      </div>
    </div>
  );
}

const TITULO_TERMINAL: Partial<Record<EstadoPedido, string>> = {
  entregado: '¡Entregado!',
  retirado: '¡Retirado!',
};

function Contenido({ s }: { s: Seguimiento }) {
  const estado = s.estado as EstadoPedido;
  const cancelado = estado === 'cancelado';
  const pasos = pasosDe(s.tipo);
  const actual = pasos.indexOf(estado);
  // En el último paso no queda nada por hacer: se muestra como cumplido, no como "en curso".
  const terminal = actual === pasos.length - 1;
  const fechaDe = new Map(s.eventos.map((e) => [e.estado, e.fecha]));
  const telefono = s.negocio.telefono;

  return (
    <>
      <section className="rounded-xl border bg-card p-5 text-center shadow-xs">
        <p className="text-sm text-muted-foreground">Pedido #{s.pedido}</p>
        <h1
          className={cn(
            'mt-1 text-3xl font-semibold tracking-tight',
            cancelado ? 'text-destructive' : 'text-foreground',
          )}
        >
          {terminal ? TITULO_TERMINAL[estado] : PASO_LABEL[estado]}
        </h1>
        {s.fechaCompromiso && !cancelado && (
          <p className="mt-1 text-sm text-muted-foreground">
            Fecha prevista: {formatFechaNegocio(s.fechaCompromiso)}
          </p>
        )}
      </section>

      {cancelado ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-card p-4 text-sm"
        >
          <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
          Este pedido fue cancelado. Si tienes dudas, comunícate con el negocio.
        </p>
      ) : (
        <ol aria-label="Avance del pedido" className="rounded-xl border bg-card p-5 shadow-xs">
          {pasos.map((p, i) => {
            const hecho = i < actual || (terminal && i === actual);
            const ahora = i === actual && !terminal;
            const fecha = fechaDe.get(p);
            return (
              <li
                key={p}
                {...(ahora ? { 'aria-current': 'step' as const } : {})}
                className="relative flex gap-3 pb-6 last:pb-0"
              >
                {i < pasos.length - 1 && (
                  <span
                    aria-hidden
                    className={cn(
                      'absolute top-8 bottom-0 left-4 w-0.5 -translate-x-1/2',
                      hecho ? 'bg-primary' : 'bg-border',
                    )}
                  />
                )}
                <span
                  aria-hidden
                  className={cn(
                    'z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold',
                    hecho && 'border-primary bg-primary text-primary-foreground',
                    ahora && 'border-primary bg-background text-primary ring-4 ring-primary/20',
                    !hecho && !ahora && 'border-border bg-background text-muted-foreground',
                  )}
                >
                  {hecho ? <Check className="size-4" /> : i + 1}
                </span>
                <div className="min-w-0 pt-1">
                  <p className={cn('font-medium', !hecho && !ahora && 'text-muted-foreground')}>
                    {PASO_LABEL[p]}
                    <span className="sr-only">
                      {hecho ? ' (listo)' : ahora ? ' (paso actual)' : ' (pendiente)'}
                    </span>
                  </p>
                  {ahora && <p className="text-sm font-semibold text-primary">Estamos aquí</p>}
                  {fecha && <p className="text-xs text-muted-foreground">{formatFecha(fecha)}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <section className="space-y-3 rounded-xl border bg-card p-5 shadow-xs">
        <div>
          <h2 className="text-sm font-semibold">Tu pedido</h2>
          <p className="text-sm text-muted-foreground">{s.resumen}</p>
        </div>
        <dl className="space-y-1 border-t pt-3 text-sm tabular-nums">
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatSoles(s.total)}</dd>
          </div>
          {s.saldo > 0 && !cancelado && (
            <div className="flex justify-between">
              <dt>Saldo pendiente</dt>
              <dd className="font-semibold">{formatSoles(s.saldo)}</dd>
            </div>
          )}
        </dl>
      </section>

      {telefono && (
        <a
          href={`tel:${telefono}`}
          className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-base font-medium text-primary-foreground"
        >
          <Phone className="size-5" aria-hidden /> Llamar al negocio: {telefono}
        </a>
      )}
    </>
  );
}
