import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppShell } from './AppShell';

describe('<AppShell>', () => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });

  it('ofrece un enlace "Saltar al contenido" que apunta al contenido principal', async () => {
    const root = createRootRoute({
      component: () => (
        <AppShell>
          <p>Contenido</p>
        </AppShell>
      ),
    });
    const index = createRoute({ getParentRoute: () => root, path: '/', component: () => null });
    const router = createRouter({
      routeTree: root.addChildren([index]),
      history: createMemoryHistory({ initialEntries: ['/'] }),
    });
    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );
    const salto = await screen.findByRole('link', { name: 'Saltar al contenido' });
    expect(salto.getAttribute('href')).toBe('#contenido');
    expect(document.getElementById('contenido')?.tagName).toBe('MAIN');
    expect(screen.getByRole('button', { name: 'Abrir menú' })).toBeTruthy();
  });
});
