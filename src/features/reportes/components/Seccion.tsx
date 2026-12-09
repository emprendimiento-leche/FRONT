import type { ReactNode } from 'react';

/** Bloque de un reporte: título, acción opcional (p. ej. Descargar CSV) y contenido. */
export function Seccion({
  titulo,
  accion,
  children,
}: {
  titulo: string;
  accion?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold">{titulo}</h3>
        {accion}
      </div>
      {children}
    </section>
  );
}
