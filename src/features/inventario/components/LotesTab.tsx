import { type EstadoLote, formatCantidad } from '@leche/back/contract';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { FiltroSelect } from '@/shared/components/FiltroSelect';
import { formatFechaNegocio, textoVencimiento } from '@/shared/lib/dates';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import type { Lote } from '../api/inventario';
import { useLotes } from '../hooks/useInventario';
import { MermaDialog } from './MermaDialog';

const ESTADOS: { value: EstadoLote; label: string }[] = [
  { value: 'vigente', label: 'Vigentes' },
  { value: 'por_vencer', label: 'Por vencer' },
  { value: 'vencido', label: 'Vencidos' },
];

export function LotesTab() {
  const [estado, setEstado] = useState<string | undefined>();
  const [merma, setMerma] = useState<Lote | null>(null);
  const filtro = ESTADOS.find((e) => e.value === estado)?.value;
  const query = useLotes(filtro ? { estado: filtro } : {});

  return (
    <>
      <div className="mb-4">
        <FiltroSelect
          label="Filtrar por estado del lote"
          todosLabel="Todos con stock"
          value={estado}
          onChange={setEstado}
          options={ESTADOS}
          className="w-full sm:w-52"
        />
      </div>

      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.length === 0 ? (
        <EstadoVacio
          titulo={filtro ? 'No hay lotes en ese estado' : 'No hay lotes con stock'}
          descripcion="Los lotes aparecen al registrar compras."
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-lg border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted text-left text-xs text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Lote
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Producto
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Actual / inicial
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Vencimiento
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {query.data.map((l) => (
                  <tr key={l.id}>
                    <td className="px-3 py-2 font-mono text-xs">{l.codigoLote}</td>
                    <td className="px-3 py-2">{l.productoNombre}</td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                      {formatCantidad(l.cantidadActual, l.unidad)} /{' '}
                      {formatCantidad(l.cantidadInicial, l.unidad)}
                    </td>
                    <td className="px-3 py-2">
                      <Vencimiento lote={l} />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <AccionMerma onClick={() => setMerma(l)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {query.data.map((l) => (
              <li key={l.id}>
                <Card>
                  <CardContent className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium">{l.productoNombre}</p>
                      <span className="font-mono text-xs text-muted-foreground">
                        {l.codigoLote}
                      </span>
                    </div>
                    <p className="text-sm tabular-nums">
                      {formatCantidad(l.cantidadActual, l.unidad)}{' '}
                      <span className="text-muted-foreground">
                        de {formatCantidad(l.cantidadInicial, l.unidad)}
                      </span>
                    </p>
                    <Vencimiento lote={l} />
                    <AccionMerma onClick={() => setMerma(l)} />
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
      <MermaDialog lote={merma} onClose={() => setMerma(null)} />
    </>
  );
}

function AccionMerma({ onClick }: { onClick: () => void }) {
  return (
    <SoloRol roles={['admin', 'bodega']}>
      <Button variant="ghost" size="sm" onClick={onClick}>
        <Trash2 aria-hidden /> Registrar merma
      </Button>
    </SoloRol>
  );
}

function Vencimiento({ lote: l }: { lote: Lote }) {
  if (!l.fechaVencimiento || l.diasParaVencer === null) {
    return <span className="text-sm text-muted-foreground">Sin vencimiento</span>;
  }
  return (
    <span className="flex flex-wrap items-center gap-2 text-sm">
      <span className="whitespace-nowrap">{formatFechaNegocio(l.fechaVencimiento)}</span>
      <span className="text-muted-foreground">{textoVencimiento(l.diasParaVencer)}</span>
      {l.estado === 'vencido' && <Badge variant="destructive">Vencido</Badge>}
      {l.estado === 'por_vencer' && <Badge variant="secondary">Por vencer</Badge>}
    </span>
  );
}
