import { formatCantidad } from '@leche/back/contract';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft, Ban } from 'lucide-react';
import { useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { EstadoError, ListaSkeleton } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { formatFecha, formatFechaNegocio } from '@/shared/lib/dates';
import { formatSoles } from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { useCompra } from '../hooks/useCompras';
import { AnularCompraDialog } from './AnularCompraDialog';
import { EstadoCompraBadge } from './EstadoCompraBadge';

export function CompraDetallePage() {
  const { id } = useParams({ from: '/compras/$id' });
  const query = useCompra(Number(id));
  const [anulando, setAnulando] = useState(false);

  return (
    <>
      <Button variant="ghost" size="sm" asChild className="mb-2 -ml-3">
        <Link to="/compras">
          <ArrowLeft aria-hidden /> Compras
        </Link>
      </Button>
      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <Detalle compra={query.data} onAnular={() => setAnulando(true)} />
      )}
      {query.data && (
        <AnularCompraDialog compraId={query.data.id} open={anulando} onOpenChange={setAnulando} />
      )}
    </>
  );
}

function Detalle({
  compra: c,
  onAnular,
}: {
  compra: NonNullable<ReturnType<typeof useCompra>['data']>;
  onAnular: () => void;
}) {
  return (
    <>
      <PageHeader titulo={`Compra a ${c.proveedorNombre}`} descripcion={`N.º ${c.id}`}>
        <div className="flex items-center gap-2">
          <EstadoCompraBadge estado={c.estado} />
          {c.estado === 'registrada' && (
            <SoloRol roles={['admin']}>
              <Button variant="outline" onClick={onAnular}>
                <Ban aria-hidden /> Anular
              </Button>
            </SoloRol>
          )}
        </div>
      </PageHeader>

      <Card className="mb-4">
        <CardContent>
          <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <Dato label="Fecha" valor={formatFechaNegocio(c.fecha)} />
            <Dato label="Documento" valor={c.numeroDocumento ?? '—'} />
            <Dato
              label="Registrada por"
              valor={`${c.usuarioNombre} · ${formatFecha(c.createdAt)}`}
            />
            <Dato label="Total" valor={formatSoles(c.total)} fuerte />
            {c.notas && <Dato label="Notas" valor={c.notas} />}
          </dl>
          {c.estado === 'anulada' && (
            <p role="status" className="mt-4 rounded-md border border-destructive/40 p-3 text-sm">
              <strong>Anulada</strong>
              {c.anuladaAt ? ` el ${formatFecha(c.anuladaAt)}` : ''}. Motivo: {c.motivoAnulacion}
            </p>
          )}
        </CardContent>
      </Card>

      <h2 className="mb-2 text-lg font-semibold">Productos</h2>
      <ul className="space-y-3">
        {c.items.map((it) => (
          <li key={it.id}>
            <Card>
              <CardContent className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium">{it.productoNombre}</p>
                  <p className="font-semibold tabular-nums">{formatSoles(it.subtotal)}</p>
                </div>
                <p className="text-sm text-muted-foreground tabular-nums">
                  {formatCantidad(it.cantidad, it.unidad)} × {formatSoles(it.costoUnitario)}
                </p>
                <p className="text-sm">
                  Lote <span className="font-mono">{it.codigoLote}</span> · Vence{' '}
                  {it.fechaVencimiento
                    ? formatFechaNegocio(it.fechaVencimiento)
                    : 'sin vencimiento'}
                </p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}

function Dato({ label, valor, fuerte }: { label: string; valor: string; fuerte?: boolean }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={fuerte ? 'text-lg font-semibold tabular-nums' : 'font-medium'}>{valor}</dd>
    </div>
  );
}
