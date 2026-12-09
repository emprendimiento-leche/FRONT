import { Link, type LinkProps, Outlet } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { EnModuloContext } from './PageHeader';

export type ModuleNavItem = {
  to: LinkProps['to'];
  label: string;
  icon?: LucideIcon;
  /** Para conservar search params entre pestañas (p. ej. `(prev) => prev`). */
  search?: LinkProps['search'];
};

const tabClass =
  'inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:px-4 sm:whitespace-nowrap';

/**
 * Pestañas del módulo. En móvil van en una grilla de 3 columnas (nada queda oculto
 * por scroll); desde `sm` van en una sola fila.
 */
export function ModuleNav({ items, label }: { items: ModuleNavItem[]; label: string }) {
  return (
    <nav
      aria-label={label}
      className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 sm:flex sm:w-fit"
    >
      {items.map(({ to, label: texto, icon: Icon, search }) => (
        <Link
          key={texto}
          to={to}
          {...(search ? { search } : {})}
          className={cn(tabClass)}
          activeProps={{
            className: 'bg-background text-foreground shadow-sm',
            'aria-current': 'page',
          }}
        >
          {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
          {texto}
        </Link>
      ))}
    </nav>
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
