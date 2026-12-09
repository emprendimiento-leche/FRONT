import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from './LoginPage';

function mockFetch(status: number, cuerpo: unknown) {
  const fetchMock = vi.fn(async () => Response.json(cuerpo, { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function renderLogin() {
  const root = createRootRoute();
  const login = createRoute({ getParentRoute: () => root, path: '/login', component: LoginPage });
  const router = createRouter({
    routeTree: root.addChildren([login]),
    history: createMemoryHistory({ initialEntries: ['/login'] }),
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  await screen.findByRole('button', { name: 'Entrar' });
}

afterEach(() => vi.unstubAllGlobals());

describe('<LoginPage>', () => {
  it('muestra el mensaje de BACK cuando las credenciales son incorrectas', async () => {
    const fetchMock = mockFetch(401, {
      error: { code: 'INVALID_CREDENTIALS', message: 'Correo o contraseña incorrectos' },
    });
    await renderLogin();
    await userEvent.type(screen.getByLabelText('Correo'), 'ventas@leche.local');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'incorrecta');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Correo o contraseña incorrectos');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('valida el correo en el cliente antes de llamar a la API', async () => {
    const fetchMock = mockFetch(200, {});
    await renderLogin();
    await userEvent.type(screen.getByLabelText('Correo'), 'no-es-correo');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    await waitFor(() => expect(screen.getByText('Correo inválido')).toBeTruthy());
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('permite mostrar la contraseña', async () => {
    await renderLogin();
    const campo = screen.getByLabelText('Contraseña');
    expect(campo.getAttribute('type')).toBe('password');
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }));
    expect(campo.getAttribute('type')).toBe('text');
  });

  it('en desarrollo ofrece entrar como admin, ventas o bodega', async () => {
    await renderLogin();
    expect(screen.getByText('Desarrollo: entrar como')).toBeTruthy();
    for (const rol of ['Admin', 'Ventas', 'Bodega']) {
      expect(screen.getByRole('button', { name: rol })).toBeTruthy();
    }
  });
});
