import { formatCantidad, parseCantidad, UNIDAD_INFO, type Unidad } from '@leche/back/contract';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { estadoStock, type LineaVenta, pasoDe } from '../nuevaVenta';

export type Producto = {
  id: number;
  nombre: string;
  unidad: Unidad;
  precioVenta: number;
};

type Props = {
  productos: Producto[];
  lineas: LineaVenta[];
  /** Importe de cada línea (`null` si la cantidad es inválida). */
  subtotales: (number | null)[];
  /** Stock disponible por producto en milésimas; `null` mientras carga. */
  disponibles: Map<number, number> | null;
  /** Solo la venta "ahora" exige stock; en las demás se encarga lo que falte. */
  limitarStock: boolean;
  onAgregar: (p: Producto) => void;
  onMover: (p: Producto, signo: 1 | -1) => void;
  onEscribir: (id: number, cantidad: string) => void;
};

/** Catálogo táctil para agregar productos y, debajo, las líneas de la venta con su stepper. */
export function ProductosYLineas({
  productos,
  lineas,
  subtotales,
  disponibles,
  limitarStock,
  onAgregar,
  onMover,
  onEscribir,
}: Props) {
  const porId = new Map(productos.map((p) => [p.id, p]));
  return (
    <>
      <section aria-labelledby="titulo-productos" className="space-y-2">
        <h2 id="titulo-productos" className="text-lg font-semibold">
          Productos
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {productos.map((p) => (
            <li key={p.id}>
              <TarjetaProducto
                producto={p}
                disponible={disponibles ? (disponibles.get(p.id) ?? 0) : null}
                ahora={limitarStock}
                cantidad={lineas.find((l) => l.productoId === p.id)?.cantidad ?? null}
                onAgregar={() => onAgregar(p)}
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-venta" className="space-y-2">
        <h2 id="titulo-venta" className="text-lg font-semibold">
          Venta
        </h2>
        {lineas.length === 0 ? (
          <p className="rounded-lg border border-dashed bg-card px-4 py-8 text-center text-muted-foreground">
            Toca un producto para agregarlo a la venta.
          </p>
        ) : (
          <ul className="space-y-3">
            {lineas.map((l, i) => {
              const p = porId.get(l.productoId);
              if (!p) return null;
              const cantidad = parseCantidad(l.cantidad, p.unidad);
              const hay = disponibles?.get(p.id);
              return (
                <li key={l.productoId}>
                  <FilaVenta
                    producto={p}
                    cantidad={l.cantidad}
                    invalida={cantidad === null}
                    subtotal={subtotales[i] ?? null}
                    excede={
                      limitarStock && cantidad !== null && hay !== undefined && cantidad > hay
                    }
                    disponible={hay}
                    quitar={cantidad !== null && cantidad <= pasoDe(p.unidad)}
                    onMover={(s) => onMover(p, s)}
                    onEscribir={(t) => onEscribir(p.id, t)}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}

function TarjetaProducto({
  producto: p,
  disponible,
  ahora,
  cantidad,
  onAgregar,
}: {
  producto: Producto;
  /** Milésimas; `null` mientras se desconoce. */
  disponible: number | null;
  ahora: boolean;
  cantidad: string | null;
  onAgregar: () => void;
}) {
  const stock = estadoStock(disponible, p.unidad, ahora);
  return (
    <button
      type="button"
      onClick={onAgregar}
      disabled={stock.deshabilitado}
      aria-label={`Agregar ${p.nombre}`}
      className={cn(
        'flex min-h-24 w-full flex-col items-start justify-between gap-1 rounded-xl border bg-card p-4 text-left shadow-xs outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 active:bg-accent disabled:cursor-not-allowed disabled:opacity-50',
        cantidad && 'border-primary ring-1 ring-primary',
      )}
    >
      <span className="flex w-full items-start justify-between gap-2">
        <span className="text-lg font-semibold">{p.nombre}</span>
        {cantidad && (
          <span className="shrink-0 rounded-full bg-primary px-2.5 py-0.5 text-sm font-semibold text-primary-foreground tabular-nums">
            {cantidad} {UNIDAD_INFO[p.unidad].abrev}
          </span>
        )}
      </span>
      <span className="text-base tabular-nums">
        {formatSoles(p.precioVenta)}{' '}
        <span className="text-muted-foreground">por {UNIDAD_INFO[p.unidad].abrev}</span>
      </span>
      <span className="text-sm text-muted-foreground tabular-nums">{stock.texto}</span>
    </button>
  );
}

function FilaVenta({
  producto: p,
  cantidad,
  invalida,
  subtotal,
  excede,
  disponible,
  quitar,
  onMover,
  onEscribir,
}: {
  producto: Producto;
  cantidad: string;
  invalida: boolean;
  subtotal: number | null;
  excede: boolean;
  disponible: number | undefined;
  /** Con el mínimo, "−" quita la línea. */
  quitar: boolean;
  onMover: (signo: 1 | -1) => void;
  onEscribir: (texto: string) => void;
}) {
  const paso = formatCantidad(pasoDe(p.unidad), p.unidad);
  return (
    <Card className="gap-3 py-4">
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <p className="font-medium">
            {p.nombre}
            <span className="block text-sm text-muted-foreground tabular-nums">
              {formatSoles(p.precioVenta)} por {UNIDAD_INFO[p.unidad].abrev}
            </span>
          </p>
          <p className="text-2xl font-semibold tabular-nums" data-testid={`subtotal-${p.id}`}>
            <span className="sr-only">Subtotal: </span>
            {subtotal === null ? '—' : formatSoles(subtotal)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="size-14 shrink-0"
            aria-label={quitar ? `Quitar ${p.nombre}` : `Restar ${paso} de ${p.nombre}`}
            onClick={() => onMover(-1)}
          >
            {quitar ? <Trash2 aria-hidden /> : <Minus aria-hidden />}
          </Button>
          <div className="relative min-w-0 flex-1">
            <Input
              inputMode="decimal"
              autoComplete="off"
              aria-label={`Cantidad de ${p.nombre}`}
              aria-invalid={invalida}
              value={cantidad}
              onChange={(e) => onEscribir(e.target.value)}
              className="h-14 pr-10 text-center text-2xl font-semibold tabular-nums md:text-2xl"
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-foreground">
              {UNIDAD_INFO[p.unidad].abrev}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            className="size-14 shrink-0"
            aria-label={`Sumar ${paso} a ${p.nombre}`}
            onClick={() => onMover(1)}
          >
            <Plus aria-hidden />
          </Button>
        </div>
        {invalida && (
          <p role="alert" className="text-sm text-destructive">
            {UNIDAD_INFO[p.unidad].permiteFraccion
              ? 'Ingresa una cantidad válida (hasta 3 decimales)'
              : 'Ingresa una cantidad entera'}
          </p>
        )}
        {excede && disponible !== undefined && (
          <p className="text-sm font-medium text-destructive">
            Solo hay {formatCantidad(disponible, p.unidad)} disponible
          </p>
        )}
      </CardContent>
    </Card>
  );
}
