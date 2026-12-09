import { Store, Truck } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { ENTREGAS, type Entrega } from '../nuevaVenta';

const ENTREGA_INFO: Record<Entrega, { titulo: string; detalle: string; icon: typeof Store }> = {
  recojo: { titulo: 'Recojo', detalle: 'El cliente viene al local', icon: Store },
  delivery: { titulo: 'Delivery', detalle: 'Se envía a una dirección', icon: Truck },
};

const CUANDO = [
  { ahora: true, titulo: 'Ahora' },
  { ahora: false, titulo: 'Más tarde' },
] as const;

/** "¿Cómo se entrega?": radios grandes y táctiles; en recojo, "¿Cuándo se lo lleva?" (Ahora / Más tarde). */
export function ModoEntregaSelector({
  entrega,
  onEntrega,
  seLoLlevaAhora,
  onSeLoLlevaAhora,
}: {
  entrega: Entrega;
  onEntrega: (e: Entrega) => void;
  seLoLlevaAhora: boolean;
  onSeLoLlevaAhora: (v: boolean) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-lg font-semibold">¿Cómo se entrega?</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {ENTREGAS.map((e) => {
          const { titulo, detalle, icon: Icono } = ENTREGA_INFO[e];
          const activo = entrega === e;
          return (
            <label
              key={e}
              className={cn(
                'flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border bg-card px-4 py-3 transition-colors hover:bg-accent has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
                activo && 'border-primary bg-secondary ring-1 ring-primary',
              )}
            >
              <input
                type="radio"
                name="entrega"
                value={e}
                checked={activo}
                onChange={() => onEntrega(e)}
                className="sr-only"
              />
              <Icono className="size-6 shrink-0" aria-hidden />
              <span className="min-w-0">
                <span className="block text-base font-semibold">{titulo}</span>
                <span className="block text-sm text-muted-foreground">{detalle}</span>
              </span>
            </label>
          );
        })}
      </div>
      {entrega === 'recojo' && (
        <div
          role="radiogroup"
          aria-labelledby="cuando-lleva"
          className="space-y-2 rounded-xl border bg-card px-4 py-3"
        >
          <p id="cuando-lleva" className="text-base font-semibold">
            ¿Cuándo se lo lleva?
          </p>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            {CUANDO.map(({ ahora, titulo }) => (
              <label
                key={titulo}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center justify-center rounded-md px-3 text-base font-medium transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
                  seLoLlevaAhora === ahora
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-accent',
                )}
              >
                <input
                  type="radio"
                  name="cuando"
                  value={titulo}
                  checked={seLoLlevaAhora === ahora}
                  onChange={() => onSeLoLlevaAhora(ahora)}
                  className="sr-only"
                />
                {titulo}
              </label>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            {seLoLlevaAhora
              ? 'Se cobra y se entrega en este momento'
              : 'Queda pendiente hasta que venga a recoger. Se cobra al entregar'}
          </p>
        </div>
      )}
    </fieldset>
  );
}
