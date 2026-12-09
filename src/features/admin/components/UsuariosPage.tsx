import { Info, Pencil, Plus, Power } from 'lucide-react';
import { useState } from 'react';
import { useMe } from '@/features/auth/hooks/useMe';
import { ConfirmarDesactivacion } from '@/shared/components/ConfirmarDesactivacion';
import { EstadoBadge } from '@/shared/components/EstadoBadge';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { ROL_LABEL } from '@/shared/lib/roles';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import type { Usuario } from '../api/admin';
import { useActualizarUsuario, useUsuarios } from '../hooks/useAdmin';
import { UsuarioForm } from './UsuarioForm';

export function UsuariosPage() {
  const query = useUsuarios();
  const { data: me } = useMe();
  const actualizar = useActualizarUsuario();
  const [formulario, setFormulario] = useState<Usuario | 'nuevo' | null>(null);

  return (
    <>
      <PageHeader>
        <Button onClick={() => setFormulario('nuevo')}>
          <Plus aria-hidden /> Nuevo usuario
        </Button>
      </PageHeader>

      <p className="mb-4 flex items-start gap-2 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          Para que pueda entrar, agrégalo también en Cloudflare Access.
          {import.meta.env.DEV && (
            <> En desarrollo no hace falta: para probar su rol usa «Ver como», arriba.</>
          )}
        </span>
      </p>

      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.length === 0 ? (
        <EstadoVacio titulo="Aún no hay usuarios" />
      ) : (
        <ul className="divide-y rounded-lg border bg-card">
          {query.data.map((u) => {
            const esYo = u.id === me?.id;
            return (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {u.nombre}
                    {esYo && <Badge>Tú</Badge>}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{u.email}</p>
                  <p className="mt-1 flex items-center gap-2">
                    <Badge variant="outline">{ROL_LABEL[u.rol]}</Badge>
                    <EstadoBadge activo={u.activo} />
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => setFormulario(u)}>
                    <Pencil aria-hidden /> Editar
                  </Button>
                  {esYo ? null : u.activo ? (
                    <ConfirmarDesactivacion
                      entidad="al usuario"
                      nombre={u.nombre}
                      disabled={actualizar.isPending}
                      onConfirm={() =>
                        actualizar.mutate({
                          id: u.id,
                          cambios: { activo: false },
                          mensaje: 'Usuario desactivado',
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
                          id: u.id,
                          cambios: { activo: true },
                          mensaje: 'Usuario activado',
                        })
                      }
                    >
                      <Power aria-hidden /> Activar
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ResponsiveModal
        open={formulario !== null}
        onOpenChange={(o) => !o && setFormulario(null)}
        title={formulario === 'nuevo' ? 'Nuevo usuario' : 'Editar usuario'}
      >
        {formulario !== null && (
          <UsuarioForm
            key={formulario === 'nuevo' ? 'nuevo' : formulario.id}
            {...(formulario === 'nuevo'
              ? {}
              : { usuario: formulario, esYo: formulario.id === me?.id })}
            onDone={() => setFormulario(null)}
          />
        )}
      </ResponsiveModal>
    </>
  );
}
