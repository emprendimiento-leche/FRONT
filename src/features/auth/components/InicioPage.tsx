import {
  ESTADO_LABEL,
  type EstadoPedido,
  formatCantidad,
  hoyLima,
  METODO_PAGO_LABEL,
  METODOS_PAGO,
  type Rol,
  type Unidad,
} from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  CircleCheck,
  ClipboardList,
  HandCoins,
  type LucideIcon,
  Receipt,
  ShoppingCart,
  Store,
  TriangleAlert,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { usePorPedir } from '@/features/compras/hooks/useCompras';
import { useLotes, useStock } from '@/features/inventario/hooks/useInventario';
import { KpiCard } from '@/features/reportes/components/KpiCard';
import { useCobros, useResumen } from '@/features/reportes/hooks/useReportes';
import { EstadoError } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { formatFechaNegocio, textoVencimiento } from '@/shared/lib/dates';
import { NOMBRE_APP } from '@/shared/lib/marca';
import { formatSoles } from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';
import { useConfig, useMe } from '../hooks/useMe';

type Acceso = {
  to: '/ventas/nueva' | '/compras/nueva';
  titulo: string;
  icon: LucideIcon;
  roles: readonly Rol[];
};

const ACCESOS: Acceso[] = [
  { to: '/ventas/nueva', titulo: 'Nueva venta', icon: Store, roles: ['admin', 'ventas'] },
  { to: '/compras/nueva', titulo: 'Nueva compra', icon: Receipt, roles: ['admin', 'bodega'] },
];

export function InicioPage() {
  const { data: config } = useConfig();
  const { data: me } = useMe();
  const negocio = config?.nombre_negocio;
  const primerNombre = me?.nombre.trim().split(/\s+/)[0];

  return (
    <>
      <PageHeader
        titulo={primerNombre ? `¡Hola, ${primerNombre}!` : '¡Hola!'}
        descripcion={`Te damos la bienvenida a ${negocio || NOMBRE_APP}. ¿Qué quieres hacer hoy?`}
      />
      {!me ? (
        <Skeleton className="h-32 w-full" aria-label="Cargando" />
      ) : (
        <>
          <AccesosRapidos rol={me.rol} />
          {me.rol === 'bodega' ? <Alertas /> : <Comercial />}
        </>
      )}
    </>
  );
}

function AccesosRapidos({ rol }: { rol: Rol }) {
  const accesos = ACCESOS.filter((a) => a.roles.includes(rol));
  return (
    <nav aria-label="Accesos rápidos" className="mb-6 grid gap-3 sm:flex sm:flex-wrap">
      {accesos.map(({ to, titulo, icon: Icon }) => (
        <Button key={to} asChild size="lg" className="min-h-12 justify-start sm:justify-center">
          <Link to={to}>
            <Icon aria-hidden /> {titulo}
          </Link>
        </Button>
      ))}
      <AccesoPorPedir />
      {rol === 'bodega' && (
        <Button
          asChild
          size="lg"
          variant="outline"
          className="min-h-12 justify-start sm:justify-center"
        >
          <Link to="/inventario/stock">Ir a Inventario</Link>
        </Button>
      )}
    </nav>
  );
}

/** Solo aparece cuando hay productos por comprar para cubrir los pedidos abiertos. */
function AccesoPorPedir() {
  const { data } = usePorPedir();
  const n = data?.filter((f) => f.faltante > 0).length ?? 0;
  if (n === 0) return null;
  return (
    <Button
      asChild
      size="lg"
      variant="outline"
      className="min-h-12 justify-start sm:justify-center"
    >
      <Link to="/compras/por-pedir">
        <ClipboardList aria-hidden /> Por pedir: {n} {n === 1 ? 'producto' : 'productos'}
      </Link>
    </Button>
  );
}

const ESTADOS_ABIERTOS: EstadoPedido[] = [
  'pendiente',
  'confirmado',
  'preparado',
  'enviado',
  'listo_retiro',
];

const enlace =
  'inline-flex min-h-11 items-center gap-1 font-medium text-primary underline-offset-4 hover:underline';

/** Inicio para admin y ventas: todo sale de /reportes/resumen y /reportes/cobros de hoy. */
function Comercial() {
  const hoy = hoyLima();
  const resumen = useResumen({ desde: hoy, hasta: hoy });
  const cobros = useCobros({ desde: hoy, hasta: hoy, agrupar: 'dia' });

  return (
    <>
      <section aria-labelledby="hoy" className="mb-6">
        <h2 id="hoy" className="mb-3 text-lg font-semibold">
          Hoy
        </h2>
        {resumen.isError || cobros.isError ? (
          <EstadoError
            error={resumen.error ?? cobros.error}
            onRetry={() => {
              void resumen.refetch();
              void cobros.refetch();
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">
            <Kpi
              titulo="Ventas de hoy"
              cargando={resumen.isPending}
              valor={resumen.data && formatSoles(resumen.data.periodo.ventas)}
            />
            <Kpi
              titulo="Pedidos entregados"
              cargando={resumen.isPending}
              valor={resumen.data && String(resumen.data.periodo.pedidos)}
            />
            <Kpi
              titulo="Cobrado hoy"
              cargando={cobros.isPending}
              valor={cobros.data && formatSoles(cobros.data.totales.neto)}
            />
          </div>
        )}
        {cobros.data && (
          <div className="mt-3 rounded-xl border bg-card p-4 text-sm">
            <p className="mb-2 font-medium">Cobrado por método</p>
            {cobros.data.totales.neto === 0 && cobros.data.totales.cobrado === 0 ? (
              <p className="text-muted-foreground">Aún no hay cobros hoy.</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {METODOS_PAGO.filter((m) => cobros.data.porMetodo[m].neto !== 0).map((m) => (
                  <li key={m} className="rounded-full bg-muted px-3 py-1 tabular-nums">
                    {METODO_PAGO_LABEL[m]}{' '}
                    <span className="font-semibold">
                      {formatSoles(cobros.data.porMetodo[m].neto)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/reportes/caja" className={`mt-1 ${enlace}`}>
              Ver caja <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        )}
      </section>

      {resumen.isError ? null : (
        <>
          <div className="mb-6 grid gap-4 md:grid-cols-2">
            <PedidosAbiertos abiertos={resumen.data?.pedidosAbiertos} />
            <PorCobrar total={resumen.data?.porCobrar} />
          </div>
          <section aria-label="Alertas de inventario" className="mb-6 grid gap-4 md:grid-cols-2">
            <TarjetaAlerta
              titulo="Lotes por vencer o vencidos"
              cargando={resumen.isPending}
              error={null}
              onRetry={() => {}}
              tab="lotes"
              total={
                (resumen.data?.alertas.lotesVencidos ?? 0) +
                (resumen.data?.alertas.lotesPorVencer ?? 0)
              }
            >
              <li>
                <span className="font-semibold tabular-nums">
                  {resumen.data?.alertas.lotesVencidos}
                </span>{' '}
                vencidos
              </li>
              <li>
                <span className="font-semibold tabular-nums">
                  {resumen.data?.alertas.lotesPorVencer}
                </span>{' '}
                por vencer
              </li>
            </TarjetaAlerta>
            <TarjetaAlerta
              titulo="Productos bajo mínimo"
              cargando={resumen.isPending}
              error={null}
              onRetry={() => {}}
              tab="stock"
              total={resumen.data?.alertas.bajoMinimo.length ?? 0}
            >
              {resumen.data?.alertas.bajoMinimo.slice(0, MAX_FILAS).map((f) => (
                <li key={f.productoId} className="flex justify-between gap-2">
                  <span className="truncate">{f.nombre}</span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {formatCantidad(f.disponible, f.unidad as Unidad)} de{' '}
                    {formatCantidad(f.stockMinimo, f.unidad as Unidad)}
                  </span>
                </li>
              ))}
            </TarjetaAlerta>
          </section>
        </>
      )}
    </>
  );
}

function Kpi({
  titulo,
  valor,
  cargando,
}: {
  titulo: string;
  valor: string | undefined;
  cargando: boolean;
}) {
  return cargando || valor === undefined ? (
    <Skeleton className="h-24 w-full" />
  ) : (
    <KpiCard titulo={titulo} valor={valor} />
  );
}

function PedidosAbiertos({ abiertos }: { abiertos: Record<string, number> | undefined }) {
  const total = abiertos ? ESTADOS_ABIERTOS.reduce((t, e) => t + (abiertos[e] ?? 0), 0) : 0;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ShoppingCart className="size-5 text-primary" aria-hidden />
          Pedidos abiertos
          {abiertos && <span className="ml-auto tabular-nums">{total}</span>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {!abiertos ? (
          <Skeleton className="h-10 w-full" />
        ) : total === 0 ? (
          <p className="text-muted-foreground">No hay pedidos abiertos</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {ESTADOS_ABIERTOS.filter((e) => (abiertos[e] ?? 0) > 0).map((e) => (
              <li key={e} className="rounded-full bg-muted px-3 py-1">
                {ESTADO_LABEL[e]} <span className="font-semibold tabular-nums">{abiertos[e]}</span>
              </li>
            ))}
          </ul>
        )}
        <Link to="/ventas/tablero" search={{ tipo: 'despacho' }} className={enlace}>
          Ir al tablero <ArrowRight className="size-4" aria-hidden />
        </Link>
      </CardContent>
    </Card>
  );
}

function PorCobrar({ total }: { total: number | undefined }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <HandCoins className="size-5 text-primary" aria-hidden />
          Por cobrar
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {total === undefined ? (
          <Skeleton className="h-10 w-full" />
        ) : total === 0 ? (
          <p className="text-muted-foreground">No hay saldos pendientes</p>
        ) : (
          <p className="text-2xl font-semibold tabular-nums">{formatSoles(total)}</p>
        )}
        <Link to="/ventas/cobranzas" className={enlace}>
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
