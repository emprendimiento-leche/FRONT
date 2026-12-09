import { hoyLima } from '@leche/back/contract';
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PedidoTarjeta } from '../api/pedidos';
import { TarjetaPedido } from './TarjetaPedido';

const base: PedidoTarjeta = {
  id: 4,
  tipo: 'despacho',
  estado: 'pendiente',
  estadoPago: 'pendiente',
  totalPagado: 0,
  saldo: 5600,
  clienteId: 1,
  clienteNombre: 'Rosa Díaz',
  clienteTelefono: '999111222',
  total: 5600,
  fechaCompromiso: null,
  createdAt: new Date().toISOString(),
  itemsCount: 1,
  resumen: '2 L Leche fresca',
  token: 'a1b2c3d4e5f6a1b2c3d4e5f6',
  siguientes: ['confirmado', 'cancelado'],
};

async function renderTarjeta(pedido: PedidoTarjeta) {
  const root = createRootRoute({
    component: () => <TarjetaPedido pedido={pedido} onCambiar={vi.fn()} />,
  });
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
  render(<RouterProvider router={router} />);
  await screen.findByRole('article');
}

describe('TarjetaPedido', () => {
  it('muestra solo los botones de siguientes (Confirmar y el menú de cancelar)', async () => {
    await renderTarjeta(base);
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Preparar' })).toBeNull();
    expect(screen.getByRole('button', { name: /Más acciones del pedido 4/ })).toBeTruthy();
  });

  it('para bodega (solo preparar) no hay confirmar ni menú de cancelar', async () => {
    await renderTarjeta({ ...base, estado: 'confirmado', siguientes: ['preparado'] });
    expect(screen.getByRole('button', { name: 'Preparar' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Confirmar' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Más acciones/ })).toBeNull();
  });

  it('un pedido finalizado no muestra acciones', async () => {
    await renderTarjeta({ ...base, estado: 'entregado', siguientes: [] });
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('rotula la antigüedad y la fecha de compromiso, y ofrece llamar y WhatsApp', async () => {
    await renderTarjeta({
      ...base,
      fechaCompromiso: hoyLima(),
      createdAt: new Date(Date.now() - 2 * 3_600_000).toISOString(),
    });
    expect(screen.getByText('Creado hace 2 h')).toBeTruthy();
    expect(screen.getByText('Para hoy')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Llamar a Rosa Díaz/ })).toBeTruthy();
    expect(screen.getByRole('link', { name: /WhatsApp a Rosa Díaz/ })).toBeTruthy();
  });
});
