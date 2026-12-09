import { Info, KeyRound, Pencil, Plus, Power, PowerOff } from 'lucide-react';
import { useState } from 'react';
import { useMe } from '@/features/auth/hooks/useMe';
import { ConfirmarDesactivacionDialog } from '@/shared/components/ConfirmarDesactivacion';
import { EstadoBadge } from '@/shared/components/EstadoBadge';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { MenuAcciones } from '@/shared/components/MenuAcciones';
import { PageHeader } from '@/shared/components/PageHeader';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { ROL_LABEL } from '@/shared/lib/roles';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { DropdownMenuItem } from '@/shared/ui/dropdown-menu';
import type { Usuario } from '../api/admin';
import { useActualizarUsuario, useUsuarios } from '../hooks/useAdmin';
import { RestablecerPasswordDialog } from './RestablecerPasswordDialog';
import { UsuarioForm } from './UsuarioForm';

export function UsuariosPage() {
  const query = useUsuarios();
  const { data: me } = useMe();
  const actualizar = useActualizarUsuario();
  const [formulario, setFormulario] = useState<Usuario | 'nuevo' | null>(null);
  const [restableciendo, setRestableciendo] = useState<Usuario | null>(null);
  const [desactivando, setDesactivando] = useState<Usuario | null>(null);
  const cambiarActivo = (u: Usuario, activo: boolean) =>
    actualizar.mutate({
      id: u.id,
      cambios: { activo },
      mensaje: activo ? 'Usuario activado' : 'Usuario desactivado',
    });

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
          Cada usuario entra con su correo y una contraseña temporal que tú le entregas; debe
          cambiarla al entrar por primera vez.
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
                    {u.debeCambiarPassword && (
                      <Badge variant="secondary">Debe cambiar contraseña</Badge>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => setFormulario(u)}>
                    <Pencil aria-hidden /> Editar
                  </Button>
                  {!esYo && (
                    <MenuAcciones label={`Más acciones de ${u.nombre}`}>
                      <DropdownMenuItem onSelect={() => setRestableciendo(u)}>
                        <KeyRound aria-hidden /> Restablecer contraseña
                      </DropdownMenuItem>
                      {u.activo ? (
                        <DropdownMenuItem variant="destructive" onSelect={() => setDesactivando(u)}>
                          <PowerOff aria-hidden /> Desactivar
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          disabled={actualizar.isPending}
                          onSelect={() => cambiarActivo(u, true)}
                        >
                          <Power aria-hidden /> Activar
                        </DropdownMenuItem>
                      )}
                    </MenuAcciones>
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
      <ConfirmarDesactivacionDialog
        entidad="al usuario"
        nombre={desactivando?.nombre ?? ''}
        open={desactivando !== null}
        onOpenChange={(o) => !o && setDesactivando(null)}
        onConfirm={() => desactivando && cambiarActivo(desactivando, false)}
      />
      <RestablecerPasswordDialog usuario={restableciendo} onClose={() => setRestableciendo(null)} />
    </>
  );
}
