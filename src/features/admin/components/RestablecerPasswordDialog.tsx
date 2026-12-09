import { restablecerPasswordSchema } from '@leche/back/contract';
import { useState } from 'react';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { Button } from '@/shared/ui/button';
import type { Usuario } from '../api/admin';
import { useRestablecerPassword } from '../hooks/useAdmin';
import { generarPasswordTemporal } from '../lib/passwordTemporal';
import { PasswordTemporalCampo } from './PasswordTemporalCampo';

function Contenido({ usuario, onClose }: { usuario: Usuario; onClose: () => void }) {
  const restablecer = useRestablecerPassword();
  const [password, setPassword] = useState(generarPasswordTemporal);
  const [entregada, setEntregada] = useState(false);
  const validacion = restablecerPasswordSchema.safeParse({ passwordTemporal: password });

  if (entregada) {
    return (
      <div className="space-y-4">
        <p className="rounded-md bg-muted p-3 text-sm">
          Entrégale esta contraseña; deberá cambiarla al entrar. No volverá a mostrarse.
        </p>
        <PasswordTemporalCampo id="rst-password-final" value={password} onChange={() => {}} />
        <div className="flex justify-end">
          <Button onClick={onClose}>Listo</Button>
        </div>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!validacion.success) return;
        restablecer.mutate(
          { id: usuario.id, passwordTemporal: password },
          { onSuccess: () => setEntregada(true) },
        );
      }}
    >
      <p className="text-sm text-muted-foreground">
        Se cerrarán las sesiones de {usuario.nombre} y deberá elegir una contraseña nueva al entrar.
      </p>
      <PasswordTemporalCampo
        id="rst-password"
        value={password}
        onChange={setPassword}
        error={validacion.success ? undefined : validacion.error.issues[0]?.message}
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <SubmitButton pendiente={restablecer.isPending} disabled={!validacion.success}>
          Restablecer contraseña
        </SubmitButton>
      </div>
    </form>
  );
}

export function RestablecerPasswordDialog({
  usuario,
  onClose,
}: {
  usuario: Usuario | null;
  onClose: () => void;
}) {
  return (
    <ResponsiveModal
      open={usuario !== null}
      onOpenChange={(o) => !o && onClose()}
      title="Restablecer contraseña"
      description={usuario ? `Usuario: ${usuario.email}` : undefined}
    >
      {usuario && <Contenido key={usuario.id} usuario={usuario} onClose={onClose} />}
    </ResponsiveModal>
  );
}
