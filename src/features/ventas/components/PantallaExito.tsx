import { Link } from '@tanstack/react-router';
import { Check } from 'lucide-react';
import { formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';

export type Exito = { id: number; total: number; pagado: number; saldo: number; vuelto: number };

/** Resumen tras vender "ahora": total, pagado, vuelto y saldo. */
export function PantallaExito({ exito, onNueva }: { exito: Exito; onNueva: () => void }) {
  return (
    <div className="mx-auto max-w-md space-y-5 py-6 text-center">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-secondary text-success">
        <Check className="size-9" aria-hidden />
      </span>
      <div>
        <h2 className="text-2xl font-semibold" role="status">
          Venta #{exito.id} registrada
        </h2>
        <p className="text-sm text-muted-foreground">Ya se descontó del inventario.</p>
      </div>
      <dl className="space-y-2 rounded-xl border bg-card p-4 text-left tabular-nums">
        <FilaExito etiqueta="Total" valor={formatSoles(exito.total)} grande />
        <FilaExito etiqueta="Pagado" valor={formatSoles(exito.pagado)} />
        {exito.vuelto > 0 && (
          <FilaExito etiqueta="Vuelto a entregar" valor={formatSoles(exito.vuelto)} grande />
        )}
        {exito.saldo > 0 && (
          <FilaExito etiqueta="Saldo por cobrar" valor={formatSoles(exito.saldo)} alerta />
        )}
      </dl>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="button" size="lg" className="h-14 flex-1 text-base" onClick={onNueva}>
          Nueva venta
        </Button>
        <Button asChild variant="outline" size="lg" className="h-14 flex-1 text-base">
          <Link to="/ventas/pedidos/$id" params={{ id: String(exito.id) }}>
            Ver pedido
          </Link>
        </Button>
      </div>
    </div>
  );
}

function FilaExito({
  etiqueta,
  valor,
  grande,
  alerta,
}: {
  etiqueta: string;
  valor: string;
  grande?: boolean;
  alerta?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground">{etiqueta}</dt>
      <dd
        className={cn(
          'font-semibold',
          grande ? 'text-3xl' : 'text-xl',
          alerta && 'text-destructive',
        )}
      >
        {valor}
      </dd>
    </div>
  );
}
