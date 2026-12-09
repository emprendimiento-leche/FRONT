import { Link, type LinkProps, Outlet } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { cn } from '@/shared/lib/utils';
import { PageHeader } from './PageHeader';

export type ModuleNavItem = { to: LinkProps['to']; label: string; icon?: LucideIcon };

const tabClass =
  'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50';

export function ModuleNav({ items, label }: { items: ModuleNavItem[]; label: string }) {
  const ref = useRef<HTMLElement>(null);

  // Lleva la pestaña activa a la vista en móvil (el contenedor hace scroll horizontal).
  useEffect(() => {
    const nav = ref.current;
    const activa = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !activa) return;
    nav.scrollLeft = activa.offsetLeft - (nav.clientWidth - activa.offsetWidth) / 2;
  });

  return (
    <nav
      ref={ref}
      aria-label={label}
      className="mb-4 flex gap-1 overflow-x-auto rounded-lg bg-muted p-1 [scrollbar-width:none] sm:w-fit [&::-webkit-scrollbar]:hidden"
    >
      {items.map(({ to, label: texto, icon: Icon }) => (
        <Link
          key={texto}
          to={to}
          className={cn(tabClass)}
          activeProps={{
            className: 'bg-background text-foreground shadow-sm',
            'aria-current': 'page',
          }}
        >
          {Icon && <Icon className="size-4" aria-hidden />}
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
    <>
      <PageHeader titulo={title} descripcion={description} />
      <ModuleNav items={items} label={`Secciones de ${title}`} />
      <Outlet />
    </>
  );
}
