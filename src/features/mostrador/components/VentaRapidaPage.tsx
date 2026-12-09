import {
  formatCantidad,
  parseCantidad,
  UNIDAD_INFO,
  type Unidad,
  type VentaMostradorCreate,
} from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import { Check, Minus, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ClienteCombobox,
  type ClienteOpcion,
} from '@/features/clientes/components/ClienteCombobox';
import { useStock } from '@/features/inventario/hooks/useInventario';
import { LineaPago } from '@/features/pagos/components/LineaPago';
import { useVentaMostrador } from '@/features/pagos/hooks/usePagos';
import { aPagoInput, centimosDe, lineaPagoVacia } from '@/features/pagos/lineaPago';
import {
  type DetalleStock,
  FaltaStockDialog,
} from '@/features/pedidos/components/FaltaStockDialog';
import { subtotalLinea } from '@/features/pedidos/pedidoFormSchema';
import { useProductosActivos } from '@/features/productos/hooks/useProductos';
import { ApiError } from '@/shared/api/client';
import { BarraFija } from '@/shared/components/BarraFija';
import { EstadoError, ListaSkeleton } from '@/shared/components/Estados';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { formatSoles } from '@/shared/lib/money';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Switch } from '@/shared/ui/switch';
import {
  CANTIDAD_INICIAL,
  evaluarCobro,
  type LineaVenta,
  montosMostrados,
  type PagoEditable,
  pasoDe,
  sumarCantidad,
} from '../ventaRapida';

type Producto = {
  id: number;
  nombre: string;
  unidad: Unidad;
  precioVenta: number;
};

type Exito = { id: number; total: number; pagado: number; saldo: number; vuelto: number };

/** Punto de venta del local: tocar productos, cobrar y registrar en un solo paso. */
export function VentaRapidaPage() {
  // Cambiar la clave reinicia por completo la venta ("Nueva venta").
  const [venta, setVenta] = useState(0);
  const productos = useProductosActivos();
  if (productos.isPending) return <ListaSkeleton />;
  if (productos.isError) {
    return <EstadoError error={productos.error} onRetry={() => void productos.refetch()} />;
  }
  return (
    <Caja
      key={venta}
      productos={productos.data as Producto[]}
      onNueva={() => setVenta((v) => v + 1)}
    />
  );
}

function Caja({ productos, onNueva }: { productos: Producto[]; onNueva: () => void }) {
  const stock = useStock();
  const registrar = useVentaMostrador();
  const [lineas, setLineas] = useState<LineaVenta[]>([]);
  const [cliente, setCliente] = useState<ClienteOpcion | null>(null);
  const [descuento, setDescuento] = useState('');
  const [fiado, setFiado] = useState(false);
  const [pagos, setPagos] = useState<PagoEditable[]>([{ values: lineaPagoVacia(), manual: false }]);
  const [faltaStock, setFaltaStock] = useState<DetalleStock[] | null>(null);
  const [exito, setExito] = useState<Exito | null>(null);

  const disponibles = useMemo(
    () => new Map((stock.data ?? []).map((f) => [f.productoId, f.disponible])),
    [stock.data],
  );
  const porId = useMemo(() => new Map(productos.map((p) => [p.id, p])), [productos]);

  const subtotales = lineas.map((l) =>
    subtotalLinea({ productoId: String(l.productoId), cantidad: l.cantidad }, productos),
  );
  const subtotal = subtotales.reduce<number>((t, s) => t + (s ?? 0), 0);
  const descuentoCentimos = Math.min(centimosDe(descuento) ?? 0, subtotal);
  const total = subtotal - descuentoCentimos;
  const descuentoInvalido = descuento.trim() !== '' && centimosDe(descuento) === null;
  const cantidadesValidas = lineas.length > 0 && subtotales.every((s) => s !== null);

  const conFiado = fiado && cliente !== null;
  const mostrados = montosMostrados(total, pagos);
  const cobro = evaluarCobro({
    total,
    lineas: pagos.map((p, i) => ({ ...p.values, monto: mostrados[i] ?? '' })),
    fiado: conFiado,
    conCliente: cliente !== null,
  });
  const puedeCobrar = cobro.ok && cantidadesValidas && !descuentoInvalido && !registrar.isPending;
  const aviso = !cantidadesValidas && lineas.length > 0 ? 'Revisa las cantidades' : cobro.mensaje;

  const agregar = (p: Producto) =>
    setLineas((act) => {
      const i = act.findIndex((l) => l.productoId === p.id);
      if (i < 0) return [...act, { productoId: p.id, cantidad: CANTIDAD_INICIAL }];
      return act.map((l, j) =>
        j === i
          ? { ...l, cantidad: sumarCantidad(l.cantidad, p.unidad, pasoDe(p.unidad)) ?? l.cantidad }
          : l,
      );
    });
  const mover = (p: Producto, signo: 1 | -1) =>
    setLineas((act) =>
      act.flatMap((l) => {
        if (l.productoId !== p.id) return [l];
        const c = sumarCantidad(l.cantidad, p.unidad, signo * pasoDe(p.unidad));
        return c === null ? [] : [{ ...l, cantidad: c }];
      }),
    );
  const escribir = (id: number, cantidad: string) =>
    setLineas((act) => act.map((l) => (l.productoId === id ? { ...l, cantidad } : l)));

  const cobrar = () => {
    const items = lineas.flatMap((l) => {
      const p = porId.get(l.productoId);
      const cantidad = p ? parseCantidad(l.cantidad, p.unidad) : null;
      return cantidad === null ? [] : [{ productoId: l.productoId, cantidad }];
    });
    const json: VentaMostradorCreate = {
      ...(cliente ? { clienteId: cliente.id } : {}),
      items,
      ...(descuentoCentimos > 0 ? { descuento: descuentoCentimos } : {}),
      ...(cobro.pagos.length > 0
        ? {
            pagos: cobro.pagos.flatMap(({ linea, monto }) => {
              const p = pagos[linea];
              return p ? [aPagoInput(p.values, monto)] : [];
            }),
          }
        : {}),
    };
    registrar.mutate(json, {
      onSuccess: (r) =>
        setExito({
          id: r.id,
          total: r.total,
          pagado: r.totalPagado,
          saldo: r.saldo,
          vuelto: cobro.vuelto,
        }),
      onError: (err) => {
        if (err instanceof ApiError && err.code === 'STOCK_INSUFICIENTE') {
          setFaltaStock(Array.isArray(err.details) ? (err.details as DetalleStock[]) : []);
        }
      },
    });
  };

  if (exito) return <PantallaExito exito={exito} onNueva={onNueva} />;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-4">
          <section aria-labelledby="titulo-productos" className="space-y-2">
            <h2 id="titulo-productos" className="text-lg font-semibold">
              Productos
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {productos.map((p) => (
                <li key={p.id}>
                  <TarjetaProducto
                    producto={p}
                    disponible={stock.data ? (disponibles.get(p.id) ?? 0) : null}
                    cantidad={lineas.find((l) => l.productoId === p.id)?.cantidad ?? null}
                    onAgregar={() => agregar(p)}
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
                  const hay = disponibles.get(p.id);
                  return (
                    <li key={l.productoId}>
                      <FilaVenta
                        producto={p}
                        cantidad={l.cantidad}
                        invalida={cantidad === null}
                        subtotal={subtotales[i] ?? null}
                        excede={
                          cantidad !== null && hay !== undefined && stock.data
                            ? cantidad > hay
                            : false
                        }
                        disponible={hay}
                        quitar={cantidad !== null && cantidad <= pasoDe(p.unidad)}
                        onMover={(s) => mover(p, s)}
                        onEscribir={(t) => escribir(p.id, t)}
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="cliente-venta">Cliente (opcional)</Label>
                <ClienteCombobox
                  id="cliente-venta"
                  value={cliente}
                  onChange={(c) => {
                    setCliente(c);
                    if (!c) setFiado(false);
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="descuento-venta">Descuento (S/, opcional)</Label>
                <Input
                  id="descuento-venta"
                  inputMode="decimal"
                  autoComplete="off"
                  value={descuento}
                  aria-invalid={descuentoInvalido}
                  onChange={(e) => setDescuento(e.target.value)}
                  className="h-12 tabular-nums"
                />
                {descuentoInvalido && (
                  <p role="alert" className="text-sm text-destructive">
                    Ingresa un monto válido, con máximo 2 decimales
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cobro</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {pagos.map((p, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: las líneas de cobro no tienen id propio y solo se quita la última
                <div key={i} className={cn(i > 0 && 'space-y-3 border-t pt-4')}>
                  <LineaPago
                    value={p.values}
                    montoMostrado={mostrados[i] ?? ''}
                    {...(pagos.length > 1 ? { titulo: `Pago ${i + 1}` } : {})}
                    onChange={(v) =>
                      setPagos((act) =>
                        act.map((x, j) =>
                          j === i
                            ? { values: v, manual: x.manual || v.monto !== (mostrados[i] ?? '') }
                            : x,
                        ),
                      )
                    }
                  />
                  {i > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      className="min-h-11"
                      onClick={() => setPagos((act) => act.slice(0, -1))}
                    >
                      <Trash2 aria-hidden /> Quitar el segundo pago
                    </Button>
                  )}
                </div>
              ))}
              {pagos.length < 2 && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 w-full"
                  onClick={() =>
                    setPagos((act) => [...act, { values: lineaPagoVacia(), manual: false }])
                  }
                >
                  <Plus aria-hidden /> Agregar otro pago
                </Button>
              )}
              {cliente && (
                <div className="flex min-h-14 items-center justify-between gap-3 rounded-lg bg-muted px-3">
                  <Label htmlFor="fiado" className="text-base">
                    Dejar saldo pendiente (fiado)
                  </Label>
                  <Switch id="fiado" checked={fiado} onCheckedChange={setFiado} />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <BarraFija className="space-y-2">
        {aviso && (
          <p role="status" className="text-sm font-medium text-foreground">
            {aviso}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Total
            <span
              className="block text-3xl leading-none font-semibold text-foreground tabular-nums"
              data-testid="total"
            >
              {formatSoles(total)}
            </span>
          </p>
          <SubmitButton
            type="button"
            size="lg"
            className="h-14 min-w-44 text-base"
            pendiente={registrar.isPending}
            textoPendiente="Registrando…"
            disabled={!puedeCobrar}
            onClick={cobrar}
          >
            Cobrar y registrar
          </SubmitButton>
        </div>
      </BarraFija>

      <FaltaStockDialog detalles={faltaStock} onClose={() => setFaltaStock(null)} />
    </div>
  );
}

function TarjetaProducto({
  producto: p,
  disponible,
  cantidad,
  onAgregar,
}: {
  producto: Producto;
  /** Milésimas; `null` mientras se desconoce. */
  disponible: number | null;
  cantidad: string | null;
  onAgregar: () => void;
}) {
  const agotado = disponible !== null && disponible <= 0;
  return (
    <button
      type="button"
      onClick={onAgregar}
      disabled={agotado}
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
      <span className="text-sm text-muted-foreground tabular-nums">
        {disponible === null
          ? 'Disponible: …'
          : agotado
            ? 'Sin stock'
            : `Disponible: ${formatCantidad(disponible, p.unidad)}`}
      </span>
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

function PantallaExito({ exito, onNueva }: { exito: Exito; onNueva: () => void }) {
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
