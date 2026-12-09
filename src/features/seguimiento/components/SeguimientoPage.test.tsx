import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Route as root } from '@/routes/__root';
import { SeguimientoPage } from './SeguimientoPage';

const respuesta = {
  pedido: 4,
  tipo: 'despacho',
  estado: 'enviado',
  estadoLabel: 'Enviado',
  fechaCompromiso: null,
  total: 5600,
  saldo: 1000,
  resumen: '2 L Leche fresca',
  eventos: [{ estado: 'pendiente', fecha: '2026-12-01T15:00:00.000Z' }],
  negocio: { nombre: 'Lácteos del Valle', telefono: '999111222' },
};

function mockFetch(status: number, cuerpo: unknown) {
  const fetchMock = vi.fn(async () => Response.json(cuerpo, { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function renderPagina() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const ruta = createRoute({
    getParentRoute: () => root,
    path: '/seguimiento/$token',
    component: SeguimientoPage,
  });
  const router = createRouter({
    routeTree: root.addChildren([ruta]),
    history: createMemoryHistory({ initialEntries: ['/seguimiento/a1b2c3d4e5f6a1b2c3d4e5f6'] }),
  });
  render(
    <QueryClientProvider client={qc}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

const urlsLlamadas = (m: ReturnType<typeof mockFetch>) =>
  (m.mock.calls as unknown as [RequestInfo | URL][]).map(([u]) =>
    typeof u === 'string' ? u : u instanceof URL ? u.pathname : u.url,
  );

afterEach(() => vi.unstubAllGlobals());

describe('<SeguimientoPage>', () => {
  it('muestra el paso actual y no llama a /me', async () => {
    const m = mockFetch(200, respuesta);
    await renderPagina();
    expect(await screen.findByRole('heading', { name: 'En camino' })).toBeTruthy();
    const actual = screen.getByRole('listitem', { current: 'step' });
    expect(actual.textContent).toContain('En camino');
    expect(screen.getByText('Saldo pendiente')).toBeTruthy();
    const urls = urlsLlamadas(m);
    expect(urls.some((u) => u.includes('/api/v1/public/seguimiento/'))).toBe(true);
    expect(urls.some((u) => u.includes('/api/v1/me'))).toBe(false);
  });

  it('un 404 muestra el mensaje', async () => {
    mockFetch(404, { error: { code: 'NOT_FOUND', message: 'Pedido no encontrado' } });
    await renderPagina();
    expect(
      await screen.findByText('No encontramos este pedido. Revisa el enlace o consulta al negocio'),
    ).toBeTruthy();
  });

  it('un pedido entregado marca el último paso como cumplido, sin "Estamos aquí"', async () => {
    mockFetch(200, { ...respuesta, estado: 'entregado', saldo: 0 });
    await renderPagina();
    expect(await screen.findByRole('heading', { name: '¡Entregado!' })).toBeTruthy();
    expect(screen.queryByText('Estamos aquí')).toBeNull();
    expect(screen.queryByRole('listitem', { current: 'step' })).toBeNull();
    const ultimo = screen.getAllByRole('listitem').at(-1);
    expect(ultimo?.textContent).toContain('(listo)');
  });

  it('un pedido retirado dice "¡Retirado!"', async () => {
    mockFetch(200, { ...respuesta, tipo: 'retiro', estado: 'retirado', saldo: 0 });
    await renderPagina();
    expect(await screen.findByRole('heading', { name: '¡Retirado!' })).toBeTruthy();
  });

  it('un pedido cancelado muestra un aviso claro y no la línea de avance', async () => {
    mockFetch(200, { ...respuesta, estado: 'cancelado' });
    await renderPagina();
    expect(await screen.findByRole('heading', { name: 'Cancelado' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('fue cancelado');
    expect(screen.queryByLabelText('Avance del pedido')).toBeNull();
  });
});
