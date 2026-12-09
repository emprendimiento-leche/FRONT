import { Link } from '@tanstack/react-router';
import {
  BarChart3,
  Boxes,
  ChevronDown,
  Home,
  KeyRound,
  LogOut,
  type LucideIcon,
  Menu,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { useMe } from '@/features/auth/hooks/useMe';
import { NOMBRE_APP } from '@/shared/lib/marca';
import { ROL_LABEL } from '@/shared/lib/roles';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/shared/ui/sheet';
import { Skeleton } from '@/shared/ui/skeleton';
import { DevUserSwitcher } from './DevUserSwitcher';

type Item =
  | {
      label: string;
      icon: LucideIcon;
      to: '/' | '/ventas' | '/catalogo' | '/compras' | '/inventario' | '/reportes' | '/admin';
    }
  | { label: string; icon: LucideIcon; to?: undefined };

const ITEMS: Item[] = [
  { label: 'Inicio', icon: Home, to: '/' },
  { label: 'Ventas', icon: ShoppingCart, to: '/ventas' },
  { label: 'Catálogo', icon: Package, to: '/catalogo' },
  { label: 'Compras', icon: Receipt, to: '/compras' },
  { label: 'Inventario', icon: Boxes, to: '/inventario' },
  { label: 'Reportes', icon: BarChart3, to: '/reportes' },
  { label: 'Administración', icon: Settings, to: '/admin' },
];

const itemClass =
  'flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors';

function Nav({ onNavigate, esAdmin }: { onNavigate?: () => void; esAdmin: boolean }) {
  const items = ITEMS.filter((i) => i.to !== '/admin' || esAdmin);
  return (
    <nav aria-label="Principal" className="flex flex-col gap-1 p-3">
      {items.map(({ label, icon: Icon, to }) =>
        to ? (
          <Link
            key={label}
            to={to}
            onClick={onNavigate}
            activeOptions={{ exact: to === '/' }}
            className={cn(itemClass, 'text-sidebar-foreground hover:bg-sidebar-accent')}
            activeProps={{
              className:
                'bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary',
              'aria-current': 'page',
            }}
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </Link>
        ) : (
          <span
            key={label}
            aria-disabled="true"
            className={cn(itemClass, 'cursor-not-allowed text-muted-foreground')}
          >
            <Icon className="size-5" aria-hidden />
            {label}
            <Badge variant="outline" className="ml-auto text-xs">
              Pronto
            </Badge>
          </span>
        ),
      )}
    </nav>
  );
}

const Logo = () => (
  <span className="text-lg font-semibold tracking-tight whitespace-nowrap text-primary">
    {NOMBRE_APP}
  </span>
);

export function AppShell({ children }: { children: ReactNode }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { data: me, isLoading } = useMe();
  const cerrarSesion = useLogout();

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[16rem_1fr]">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Saltar al contenido
      </a>
      <aside className="sticky top-0 hidden h-dvh flex-col border-r bg-sidebar md:flex">
        <div className="flex h-14 items-center border-b px-5">
          <Logo />
        </div>
        <Nav esAdmin={me?.rol === 'admin'} />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur md:px-6">
          <Sheet open={menuAbierto} onOpenChange={setMenuAbierto}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menú">
                <Menu aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 bg-sidebar p-0">
              <div className="flex h-14 items-center border-b px-5">
                <SheetTitle asChild>
                  <span className="text-lg font-semibold text-primary">{NOMBRE_APP}</span>
                </SheetTitle>
                <SheetDescription className="sr-only">Menú de navegación</SheetDescription>
              </div>
              <Nav esAdmin={me?.rol === 'admin'} onNavigate={() => setMenuAbierto(false)} />
            </SheetContent>
          </Sheet>
          <span className="block min-w-0 shrink truncate md:hidden">
            <Logo />
          </span>

          <div className="ml-auto flex shrink-0 items-center gap-3">
            <DevUserSwitcher />
            {isLoading ? (
              <Skeleton className="h-9 w-28" />
            ) : me ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-11 gap-2 px-2 text-right leading-tight"
                    aria-label={`Menú de usuario, ${me.nombre}`}
                  >
                    <span className={cn(import.meta.env.DEV && 'hidden sm:block')}>
                      <span className="hidden max-w-32 truncate text-sm font-medium sm:block">
                        {me.nombre}
                      </span>
                      <span className="block text-xs font-normal text-muted-foreground">
                        {ROL_LABEL[me.rol]}
                      </span>
                    </span>
                    <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to="/cambiar-password">
                      <KeyRound aria-hidden /> Cambiar contraseña
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => void cerrarSesion()}>
                    <LogOut aria-hidden /> Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </header>

        <main
          id="contenido"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 p-4 outline-none md:p-6"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
