import { formatCantidad } from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import { ArrowRight, CircleCheck, Package, Tags, TriangleAlert, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { useLotes, useStock } from '@/features/inventario/hooks/useInventario';
import { EstadoError } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { formatFechaNegocio, textoVencimiento } from '@/shared/lib/dates';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';
import { useConfig, useMe } from '../hooks/useMe';

const ACCESOS = [
  { to: '/productos', titulo: 'Productos', texto: 'Catálogo, precios y estado.', icon: Package },
  { to: '/categorias', titulo: 'Categorías', texto: 'Organiza el catálogo.', icon: Tags },
  { to: '/proveedores', titulo: 'Proveedores', texto: 'Contactos y RUC.', icon: Truck },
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
      <Alertas />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
          to="/inventario"
          search={{ tab }}
          className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
        >
          Ver en Inventario <ArrowRight className="size-4" aria-hidden />
        </Link>
      </CardContent>
    </Card>
  );
}
