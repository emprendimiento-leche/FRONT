import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';

/**
 * Barra de acciones pegada al borde inferior en móvil (estática en escritorio).
 * Respeta el área segura del equipo y deja `scroll-padding-bottom` global
 * (index.css) para que el campo con foco no quede tapado.
 */
export function BarraFija({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'sticky bottom-0 z-10 -mx-4 border-t bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur',
        'md:static md:mx-0 md:rounded-lg md:border md:bg-card md:p-3',
        className,
      )}
    >
      {children}
    </div>
  );
}
