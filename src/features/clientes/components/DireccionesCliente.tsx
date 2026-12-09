import { Pencil, Plus, Star } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { Campo } from '@/shared/components/Campo';
import { ConfirmarDesactivacion } from '@/shared/components/ConfirmarDesactivacion';
import { EstadoError, ListaSkeleton } from '@/shared/components/Estados';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import type { Direccion } from '../api/clientes';
import { useActualizarDireccion, useAgregarDireccion, useCliente } from '../hooks/useClientes';

type Valores = { direccion: string; distrito: string; referencia: string };

function DireccionForm({
  clienteId,
  direccion,
  onDone,
}: {
  clienteId: number;
  direccion?: Direccion;
  onDone: () => void;
}) {
  const agregar = useAgregarDireccion(clienteId);
  const actualizar = useActualizarDireccion(clienteId);
  const { register, handleSubmit, setError, formState } = useForm<Valores>({
    defaultValues: {
      direccion: direccion?.direccion ?? '',
      distrito: direccion?.distrito ?? '',
      referencia: direccion?.referencia ?? '',
    },
  });
  const onSubmit = handleSubmit(async (v) => {
    if (v.direccion.trim() === '') {
      setError('direccion', { message: 'Escribe la dirección' });
      return;
    }
    if (direccion) {
      await actualizar.mutateAsync({ dirId: direccion.id, cambios: v });
    } else {
      await agregar.mutateAsync(v);
    }
    onDone();
  });
  return (
    <form
      onSubmit={(e) => {
        e.stopPropagation();
        void onSubmit(e);
      }}
      noValidate
      className="space-y-3 rounded-lg border bg-muted/40 p-3"
    >
      <Campo id="dir-direccion" label="Dirección" error={formState.errors.direccion?.message}>
        <Input id="dir-direccion" autoComplete="off" {...register('direccion')} />
      </Campo>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo id="dir-distrito" label="Distrito" error={undefined}>
          <Input id="dir-distrito" autoComplete="off" {...register('distrito')} />
        </Campo>
        <Campo id="dir-referencia" label="Referencia" error={undefined}>
          <Input id="dir-referencia" autoComplete="off" {...register('referencia')} />
        </Campo>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <SubmitButton pendiente={agregar.isPending || actualizar.isPending}>Guardar</SubmitButton>
      </div>
    </form>
  );
}

/** Detalle del cliente: datos, conteo de pedidos y gestión de direcciones. */
export function DireccionesCliente({ clienteId }: { clienteId: number }) {
  const query = useCliente(clienteId);
  const actualizar = useActualizarDireccion(clienteId);
  const [editando, setEditando] = useState<number | 'nueva' | null>(null);

  if (query.isPending) return <ListaSkeleton filas={3} />;
  if (query.isError) return <EstadoError error={query.error} onRetry={() => query.refetch()} />;
  const c = query.data;

  return (
    <div className="space-y-4">
      <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
        {c.telefono && <Dato etiqueta="Teléfono" valor={c.telefono} />}
        {c.documento && <Dato etiqueta={c.documentoTipo ?? 'Documento'} valor={c.documento} />}
        {c.email && <Dato etiqueta="Email" valor={c.email} />}
        <Dato etiqueta="Pedidos" valor={String(c.pedidosCount)} />
      </dl>
      {c.notas && <p className="text-sm text-muted-foreground">{c.notas}</p>}

      <section aria-labelledby="titulo-dirs" className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 id="titulo-dirs" className="font-semibold">
            Direcciones
          </h3>
          <SoloRol roles={['admin', 'ventas']}>
            <Button size="sm" variant="outline" onClick={() => setEditando('nueva')}>
              <Plus aria-hidden /> Agregar
            </Button>
          </SoloRol>
        </div>
        {editando === 'nueva' && (
          <DireccionForm clienteId={c.id} onDone={() => setEditando(null)} />
        )}
        {c.direcciones.length === 0 && editando !== 'nueva' && (
          <p className="text-sm text-muted-foreground">Sin direcciones registradas.</p>
        )}
        <ul className="space-y-2">
          {c.direcciones.map((d) =>
            editando === d.id ? (
              <li key={d.id}>
                <DireccionForm clienteId={c.id} direccion={d} onDone={() => setEditando(null)} />
              </li>
            ) : (
              <li key={d.id} className="space-y-1 rounded-lg border p-3 text-sm">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {d.direccion}
                  {d.principal && <Badge variant="secondary">Principal</Badge>}
                </p>
                {(d.distrito || d.referencia) && (
                  <p className="text-muted-foreground">
                    {[d.distrito, d.referencia].filter(Boolean).join(' · ')}
                  </p>
                )}
                <SoloRol roles={['admin', 'ventas']}>
                  <div className="flex flex-wrap gap-1">
                    <Button size="sm" variant="ghost" onClick={() => setEditando(d.id)}>
                      <Pencil aria-hidden /> Editar
                    </Button>
                    {!d.principal && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={actualizar.isPending}
                        onClick={() =>
                          actualizar.mutate({
                            dirId: d.id,
                            cambios: { principal: true },
                            mensaje: 'Dirección principal actualizada',
                          })
                        }
                      >
                        <Star aria-hidden /> Marcar principal
                      </Button>
                    )}
                    <ConfirmarDesactivacion
                      entidad="la dirección"
                      nombre={d.direccion}
                      disabled={actualizar.isPending}
                      onConfirm={() =>
                        actualizar.mutate({
                          dirId: d.id,
                          cambios: { activo: false },
                          mensaje: 'Dirección desactivada',
                        })
                      }
                    />
                  </div>
                </SoloRol>
              </li>
            ),
          )}
        </ul>
      </section>
    </div>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex gap-2">
      <dt className="text-muted-foreground">{etiqueta}:</dt>
      <dd className="font-medium">{valor}</dd>
    </div>
  );
}
