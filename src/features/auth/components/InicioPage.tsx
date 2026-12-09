import { ESTADO_LABEL, type EstadoPedido, formatCantidad } from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Boxes,
  CircleCheck,
  HandCoins,
  Package,
  Receipt,
  ShoppingCart,
  TriangleAlert,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useLotes, useStock } from '@/features/inventario/hooks/useInventario';
import { useCobranzas } from '@/features/pagos/hooks/usePagos';
import { useTablero } from '@/features/pedidos/hooks/usePedidos';
import { EstadoError } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { formatFechaNegocio, textoVencimiento } from '@/shared/lib/dates';
import { formatSoles } from '@/shared/lib/money';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';
import { useConfig, useMe } from '../hooks/useMe';

const ACCESOS = [
  { to: '/ventas', titulo: 'Ventas', texto: 'Tablero, pedidos y clientes.', icon: ShoppingCart },
  {
    to: '/catalogo',
    titulo: 'Catálogo',
    texto: 'Productos, categorías y proveedores.',
    icon: Package,
  },
  { to: '/compras', titulo: 'Compras', texto: 'Ingresos de mercadería.', icon: Receipt },
  { to: '/inventario', titulo: 'Inventario', texto: 'Stock, lotes y kardex.', icon: Boxes },
] as const;

export function InicioPage() {
  const { data: config } = useConfig();
  const { data: me } = useMe();
  const negocio = config?.nombre_negocio;

  return (
    <>
      <PageHeader
        titulo={negocio ? `Bienvenido a ${negocio}` : 'Bienvenido'}
        descripcion={me ? `Hola, ${me.nombre}. ¿Qué quieres hacer hoy?` : undefined}
      />
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <PedidosAbiertos />
        <PorCobrar />
      </div>
      <Alertas />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ACCESOS.map(({ to, titulo, texto, icon: Icon }) => (
          <Link key={to} to={to} className="group rounded-xl focus-visible:outline-offset-4">
            <Card className="h-full min-h-28 transition-colors group-hover:bg-accent">
              <CardHeader>
                <Icon className="mb-2 size-6 text-primary" aria-hidden />
                <CardTitle className="flex items-center justify-between">
                  {titulo}
                  <ArrowRight className="size-4" aria-hidden />
                </CardTitle>
                <CardDescription>{texto}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}

const ESTADOS_ABIERTOS: EstadoPedido[] = [
  'pendiente',
  'confirmado',
  'preparado',
  'enviado',
  'listo_retiro',
];

function PedidosAbiertos() {
  const tablero = useTablero(false);
  const conteo = new Map<EstadoPedido, number>();
  for (const p of tablero.data ?? []) conteo.set(p.estado, (conteo.get(p.estado) ?? 0) + 1);
  const total = ESTADOS_ABIERTOS.reduce((t, e) => t + (conteo.get(e) ?? 0), 0);

  if (tablero.error) {
    return <EstadoError error={tablero.error} onRetry={() => tablero.refetch()} />;
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ShoppingCart className="size-5 text-primary" aria-hidden />
          Pedidos abiertos
          {!tablero.isPending && <span className="ml-auto tabular-nums">{total}</span>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {tablero.isPending ? (
          <Skeleton className="h-10 w-full" />
        ) : total === 0 ? (
          <p className="text-muted-foreground">No hay pedidos abiertos</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {ESTADOS_ABIERTOS.filter((e) => conteo.has(e)).map((e) => (
              <li key={e} className="rounded-full bg-muted px-3 py-1">
                {ESTADO_LABEL[e]}{' '}
                <span className="font-semibold tabular-nums">{conteo.get(e)}</span>
              </li>
            ))}
          </ul>
        )}
        <Link
          to="/ventas/tablero"
          search={{ tipo: 'despacho' }}
          className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
        >
          Ir al tablero <ArrowRight className="size-4" aria-hidden />
        </Link>
      </CardContent>
    </Card>
  );
}

function PorCobrar() {
  const cobranzas = useCobranzas();
  if (cobranzas.error) {
    return <EstadoError error={cobranzas.error} onRetry={() => cobranzas.refetch()} />;
  }
  const grupos = cobranzas.data ?? [];
  const total = grupos.reduce((t, g) => t + g.saldoTotal, 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <HandCoins className="size-5 text-primary" aria-hidden />
          Por cobrar
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {cobranzas.isPending ? (
          <Skeleton className="h-10 w-full" />
        ) : total === 0 ? (
          <p className="text-muted-foreground">No hay saldos pendientes</p>
        ) : (
          <div>
            <p className="text-2xl font-semibold tabular-nums">{formatSoles(total)}</p>
            <p className="text-muted-foreground">
              {grupos.length} {grupos.length === 1 ? 'cliente debe' : 'clientes deben'}
            </p>
          </div>
        )}
        <Link
          to="/ventas/cobranzas"
          className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
        >
          Ver cobranzas <ArrowRight className="size-4" aria-hidden />
        </Link>
      </CardContent>
    </Card>
  );
}

const MAX_FILAS = 4;

function Alertas() {
  const stock = useStock();
  const lotes = useLotes({});
  const lotesEnRiesgo = (lotes.data ?? []).filter((l) => l.estado !== 'vigente');
  const bajoMinimo = (stock.data ?? []).filter((f) => f.bajoMinimo);

  return (
    <section aria-label="Alertas de inventario" className="mb-6 grid gap-4 md:grid-cols-2">
      <TarjetaAlerta
        titulo="Lotes por vencer o vencidos"
        cargando={lotes.isPending}
        error={lotes.error}
        onRetry={() => lotes.refetch()}
        tab="lotes"
        total={lotesEnRiesgo.length}
      >
        {lotesEnRiesgo.slice(0, MAX_FILAS).map((l) => (
          <li key={l.id} className="flex justify-between gap-2">
            <span className="truncate">
              {l.productoNombre} · <span className="font-mono text-xs">{l.codigoLote}</span>
            </span>
            <span className="shrink-0 text-muted-foreground">
              {l.fechaVencimiento ? formatFechaNegocio(l.fechaVencimiento) : ''}{' '}
              {l.diasParaVencer !== null ? `(${textoVencimiento(l.diasParaVencer)})` : ''}
            </span>
          </li>
        ))}
      </TarjetaAlerta>
      <TarjetaAlerta
        titulo="Productos bajo mínimo"
        cargando={stock.isPending}
        error={stock.error}
        onRetry={() => stock.refetch()}
        tab="stock"
        total={bajoMinimo.length}
      >
        {bajoMinimo.slice(0, MAX_FILAS).map((f) => (
          <li key={f.productoId} className="flex justify-between gap-2">
            <span className="truncate">{f.nombre}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {formatCantidad(f.disponible, f.unidad)} de {formatCantidad(f.stockMinimo, f.unidad)}
            </span>
          </li>
        ))}
      </TarjetaAlerta>
    </section>
  );
}

function TarjetaAlerta({
  titulo,
  cargando,
  error,
  onRetry,
  tab,
  total,
  children,
}: {
  titulo: string;
  cargando: boolean;
  error: unknown;
  onRetry: () => void;
  tab: 'stock' | 'lotes';
  total: number;
  children: ReactNode;
}) {
  if (error) return <EstadoError error={error} onRetry={onRetry} />;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {total > 0 ? (
            <TriangleAlert className="size-5 text-destructive" aria-hidden />
          ) : (
            <CircleCheck className="size-5 text-success" aria-hidden />
          )}
          {titulo}
          {!cargando && total > 0 && <span className="ml-auto tabular-nums">{total}</span>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {cargando ? (
          <Skeleton className="h-10 w-full" />
        ) : total === 0 ? (
          <p className="text-muted-foreground">Todo en orden</p>
        ) : (
          <ul className="space-y-1">{children}</ul>
        )}
        <Link
          to={tab === 'lotes' ? '/inventario/lotes' : '/inventario/stock'}
          className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
        >
          Ver en Inventario <ArrowRight className="size-4" aria-hidden />
        </Link>
      </CardContent>
    </Card>
  );
}
