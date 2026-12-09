import { Pencil, Plus, Power } from 'lucide-react';
import { useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { ConfirmarDesactivacion } from '@/shared/components/ConfirmarDesactivacion';
import { EstadoBadge } from '@/shared/components/EstadoBadge';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { Button } from '@/shared/ui/button';
import type { Categoria } from '../api/categorias';
import { useActualizarCategoria, useCategorias } from '../hooks/useCategorias';
import { CategoriaForm } from './CategoriaForm';

export function CategoriasPage() {
  const query = useCategorias();
  const actualizar = useActualizarCategoria();
  const [formulario, setFormulario] = useState<Categoria | 'nueva' | null>(null);

  return (
    <>
      <PageHeader titulo="Categorías" descripcion="Agrupa los productos del catálogo.">
        <SoloRol roles={['admin']}>
          <Button onClick={() => setFormulario('nueva')}>
            <Plus aria-hidden /> Nueva categoría
          </Button>
        </SoloRol>
      </PageHeader>

      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.length === 0 ? (
        <EstadoVacio
          titulo="Aún no hay categorías"
          descripcion="Crea la primera para organizar tus productos."
        />
      ) : (
        <ul className="divide-y rounded-lg border bg-card">
          {query.data.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
              <div className="flex min-h-11 items-center gap-3">
                <span className="font-medium">{c.nombre}</span>
                <EstadoBadge activo={c.activo} />
              </div>
              <SoloRol roles={['admin']}>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => setFormulario(c)}>
                    <Pencil aria-hidden /> Renombrar
                  </Button>
                  {c.activo ? (
                    <ConfirmarDesactivacion
                      entidad="la categoría"
                      nombre={c.nombre}
                      disabled={actualizar.isPending}
                      onConfirm={() =>
                        actualizar.mutate({
                          id: c.id,
                          cambios: { activo: false },
                          mensaje: 'Categoría desactivada',
                        })
                      }
                    />
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={actualizar.isPending}
                      onClick={() =>
                        actualizar.mutate({
                          id: c.id,
                          cambios: { activo: true },
                          mensaje: 'Categoría activada',
                        })
                      }
                    >
                      <Power aria-hidden /> Activar
                    </Button>
                  )}
                </div>
              </SoloRol>
            </li>
          ))}
        </ul>
      )}

      <ResponsiveModal
        open={formulario !== null}
        onOpenChange={(o) => !o && setFormulario(null)}
        title={formulario === 'nueva' ? 'Nueva categoría' : 'Renombrar categoría'}
      >
        {formulario !== null && (
          <CategoriaForm
            key={formulario === 'nueva' ? 'nueva' : formulario.id}
            {...(formulario === 'nueva' ? {} : { categoria: formulario })}
            onDone={() => setFormulario(null)}
          />
        )}
      </ResponsiveModal>
    </>
  );
}
