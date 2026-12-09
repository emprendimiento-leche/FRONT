import type { ReactNode } from 'react';

export function PageHeader({
  titulo,
  descripcion,
  children,
}: {
  titulo?: string;
  descripcion?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        {titulo && <h1 className="text-2xl font-semibold tracking-tight">{titulo}</h1>}
        {descripcion && <p className="text-sm text-muted-foreground">{descripcion}</p>}
      </div>
      {children}
    </div>
  );
}
