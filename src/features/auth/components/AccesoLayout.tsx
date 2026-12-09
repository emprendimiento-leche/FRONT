import { NOMBRE_APP } from '@/shared/lib/marca';
import type { ReactNode } from 'react';

/** Pantalla centrada y sin menú para iniciar sesión o cambiar la contraseña. */
export function AccesoLayout({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <p className="text-lg font-semibold tracking-tight text-primary">{NOMBRE_APP}</p>
          <h1 className="text-2xl font-semibold">{titulo}</h1>
        </div>
        <div className="space-y-4 rounded-xl border bg-card p-5 shadow-xs">{children}</div>
      </div>
    </main>
  );
}
