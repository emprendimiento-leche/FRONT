import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { destinoInventarioLegado, REDIRECCIONES_LEGADAS } from '@/shared/lib/redirects';
import { ModuleLayout, type ModuleNavItem } from './ModuleNav';

const ITEMS = [
  { to: '/m/a', label: 'Alfa' },
  { to: '/m/b', label: 'Beta' },
] as const;

async function renderEn(path: string) {
  const root = createRootRoute({ component: Outlet });
  const m = createRoute({
    getParentRoute: () => root,
    path: '/m',
    component: () => <ModuleLayout title="Mod" items={[...ITEMS] as unknown as ModuleNavItem[]} />,
  });
  const a = createRoute({ getParentRoute: () => m, path: '/a', component: () => <p>A</p> });
  const b = createRoute({ getParentRoute: () => m, path: '/b', component: () => <p>B</p> });
  const router = createRouter({
    routeTree: root.addChildren([m.addChildren([a, b])]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(<RouterProvider router={router} />);
  await screen.findByText('Mod');
}

describe('<ModuleNav>', () => {
  it('marca como activa solo la pestaña de la ruta actual', async () => {
    await renderEn('/m/b');
    expect(screen.getByRole('link', { name: 'Beta' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Alfa' }).getAttribute('aria-current')).toBeNull();
  });
});

describe('<ModuleNav> en móvil', () => {
  it('muestra todas las pestañas en una sola fila con scroll horizontal y sin saltos de línea', async () => {
    await renderEn('/m/a');
    const nav = screen.getByRole('navigation', { name: 'Secciones de Mod' });
    expect(nav.className).toContain('overflow-x-auto');
    expect(nav.className).not.toContain('flex-wrap');
    expect(screen.getByRole('link', { name: 'Alfa' }).className).toContain('whitespace-nowrap');
    expect(
      within(nav)
        .getAllByRole('link')
        .map((l) => l.textContent),
    ).toEqual(['Alfa', 'Beta']);
  });

  it('tiene un único h1 y el título de página baja a h2', async () => {
    await renderEn('/m/a');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });
});

describe('redirecciones legadas', () => {
  it('mapea rutas antiguas del catálogo', () => {
    expect(REDIRECCIONES_LEGADAS['/productos']).toBe('/catalogo/productos');
    expect(REDIRECCIONES_LEGADAS['/categorias']).toBe('/catalogo/categorias');
    expect(REDIRECCIONES_LEGADAS['/proveedores']).toBe('/catalogo/proveedores');
  });

  it('mapea /inventario?tab=...', () => {
    expect(destinoInventarioLegado({ tab: 'stock' })).toEqual({ to: '/inventario/stock' });
    expect(destinoInventarioLegado({ tab: 'lotes' })).toEqual({ to: '/inventario/lotes' });
    expect(destinoInventarioLegado({ tab: 'kardex', producto: 7 })).toEqual({
      to: '/inventario/kardex',
      search: { producto: 7 },
    });
  });
});
