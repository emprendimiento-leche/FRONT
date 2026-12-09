import { Link, type LinkProps, Outlet, useLocation } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { cn } from '@/shared/lib/utils';
import { EnModuloContext } from './PageHeader';

export type ModuleNavItem = {
  to: LinkProps['to'];
  label: string;
  icon?: LucideIcon;
  /** Para conservar search params entre pestañas (p. ej. `(prev) => prev`). */
  search?: LinkProps['search'];
  /** Activa solo con la ruta exacta (para una pestaña que es prefijo de otra). */
  exact?: boolean;
};

const tabClass =
  'inline-flex min-h-11 min-w-0 items-center sm:shrink-0 justify-center gap-2 rounded-md px-2 text-center text-sm font-medium sm:whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:px-4';

/**
 * Pestañas del módulo. En móvil se reparten en una cuadrícula de varias filas (sin cortes
 * ni scroll horizontal); desde `sm` van en una sola fila que, si no cabe, se desplaza en
 * horizontal con un degradado en el borde derecho como pista.
 */
export function ModuleNav({ items, label }: { items: ModuleNavItem[]; label: string }) {
  const nav = useRef<HTMLElement>(null);
  // La ruta activa cambia el `aria-current` del enlace; se vuelve a centrar tras cada navegación.
  const { pathname } = useLocation();
  // biome-ignore lint/correctness/useExhaustiveDependencies: `pathname` dispara el reencuadre
  useEffect(() => {
    const activa = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    activa?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }, [pathname]);

  return (
    <div className="relative mb-4 sm:w-fit">
      <nav
        ref={nav}
        aria-label={label}
        className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-1 rounded-lg bg-muted p-1 sm:flex sm:overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map(({ to, label: texto, icon: Icon, search, exact }) => (
          <Link
            key={texto}
            to={to}
            {...(search ? { search } : {})}
            {...(exact ? { activeOptions: { exact: true } } : {})}
            className={cn(tabClass)}
            activeProps={{
              className: 'bg-background text-foreground shadow-sm',
              'aria-current': 'page',
            }}
          >
            {Icon && <Icon className="hidden size-4 shrink-0 sm:block" aria-hidden />}
            {texto}
          </Link>
        ))}
      </nav>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-6 rounded-r-lg bg-gradient-to-l from-muted to-transparent sm:block"
      />
    </div>
  );
}

export function ModuleLayout({
  title,
  description,
  items,
}: {
  title: string;
  description?: string;
  items: ModuleNavItem[];
}) {
  return (
    <EnModuloContext.Provider value>
      <header className="mb-3 sm:mb-4">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="hidden text-sm text-muted-foreground sm:block">{description}</p>
        )}
      </header>
      <ModuleNav items={items} label={`Secciones de ${title}`} />
      <Outlet />
    </EnModuloContext.Provider>
  );
}
