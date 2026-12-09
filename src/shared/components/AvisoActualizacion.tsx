import { useRegisterSW } from 'virtual:pwa-register/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

const ID_TOAST = 'pwa-actualizacion';

/** Avisa cuando hay un service worker nuevo; el usuario decide cuándo recargar. */
export function AvisoActualizacion() {
  const {
    needRefresh: [hayNueva],
    updateServiceWorker,
  } = useRegisterSW();

  useEffect(() => {
    if (!hayNueva) return;
    toast('Hay una nueva versión', {
      id: ID_TOAST,
      duration: Number.POSITIVE_INFINITY,
      action: { label: 'Actualizar', onClick: () => void updateServiceWorker(true) },
    });
  }, [hayNueva, updateServiceWorker]);

  return null;
}
