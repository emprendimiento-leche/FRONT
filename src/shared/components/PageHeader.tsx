import { createContext, type ReactNode, useContext } from 'react';

/** Dentro de un módulo el h1 es el nombre del módulo; el título de la página baja a h2. */
export const EnModuloContext = createContext(false);

export function PageHeader({
  titulo,
  descripcion,
  children,
}: {
  titulo?: string;
  descripcion?: string;
  children?: ReactNode;
}) {
  const enModulo = useContext(EnModuloContext);
  const Titulo = enModulo ? 'h2' : 'h1';
  // En móvil la descripción se oculta; sin título ni acciones no queda nada que mostrar.
  const vacioEnMovil = !titulo && !children;
  return (
    <div
      className={`mb-4 flex-wrap items-start justify-between gap-3 ${vacioEnMovil ? 'hidden sm:flex' : 'flex'}`}
    >
      <div>
        {titulo && (
          <Titulo
            className={
              enModulo
                ? 'text-xl font-semibold tracking-tight'
                : 'text-2xl font-semibold tracking-tight'
            }
          >
            {titulo}
          </Titulo>
        )}
        {descripcion && (
          <p className="hidden text-sm text-muted-foreground sm:block">{descripcion}</p>
        )}
      </div>
      {children}
    </div>
  );
}
