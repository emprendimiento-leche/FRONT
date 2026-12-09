import { WifiOff } from 'lucide-react';
import { useSyncExternalStore } from 'react';

const suscribir = (cb: () => void) => {
  window.addEventListener('online', cb);
  window.addEventListener('offline', cb);
  return () => {
    window.removeEventListener('online', cb);
    window.removeEventListener('offline', cb);
  };
};

export const useEnLinea = () =>
  useSyncExternalStore(
    suscribir,
    () => navigator.onLine,
    () => true,
  );

/** Aviso fijo cuando el navegador pierde la red: la app no guarda datos sin conexión. */
export function BannerSinConexion() {
  if (useEnLinea()) return null;
  return (
    <div
      role="status"
      className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-foreground px-4 py-2 text-center text-sm text-background"
    >
      <WifiOff className="size-4 shrink-0" aria-hidden />
      Sin conexión. Los datos pueden no estar actualizados
    </div>
  );
}
