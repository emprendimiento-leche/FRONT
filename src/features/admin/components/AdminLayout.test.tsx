import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { qk } from '@/shared/api/keys';
import { AdminLayout } from './AdminLayout';

async function renderEn(rol: 'admin' | 'ventas') {
  const qc = new QueryClient({
    defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY } },
  });
  qc.setQueryData(qk.me, { id: 1, email: 'x@leche.local', nombre: 'X', rol });
  const root = createRootRoute();
  const inicio = createRoute({
    getParentRoute: () => root,
    path: '/',
    component: () => <p>Pantalla de inicio</p>,
  });
  const admin = createRoute({ getParentRoute: () => root, path: '/admin', component: AdminLayout });
  const usuarios = createRoute({
    getParentRoute: () => admin,
    path: '/usuarios',
    component: () => <p>Lista de usuarios</p>,
  });
  const router = createRouter({
    routeTree: root.addChildren([inicio, admin.addChildren([usuarios])]),
    history: createMemoryHistory({ initialEntries: ['/admin/usuarios'] }),
  });
  render(
    <QueryClientProvider client={qc}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe('guardia de /admin', () => {
  it('redirige a Inicio a quien no es admin', async () => {
    await renderEn('ventas');
    expect(await screen.findByText('Pantalla de inicio')).toBeTruthy();
    expect(screen.queryByText('Lista de usuarios')).toBeNull();
  });

  it('deja pasar al admin', async () => {
    await renderEn('admin');
    expect(await screen.findByText('Lista de usuarios')).toBeTruthy();
  });
});
