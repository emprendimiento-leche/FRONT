import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { qk } from '@/shared/api/keys';
import { VentaRapidaPage } from './VentaRapidaPage';

vi.mock('@/features/pagos/api/pagos', () => ({ crearVentaMostrador: vi.fn() }));
vi.mock('@/features/clientes/components/ClienteCombobox', () => ({
  ClienteCombobox: ({ onChange }: { onChange: (c: unknown) => void }) => (
    <button
      type="button"
      onClick={() => onChange({ id: 3, nombre: 'Rosa Díaz', telefono: null, distrito: null })}
    >
      Elegir cliente
    </button>
  ),
}));
vi.mock('@tanstack/react-router', async (orig) => ({
  ...(await orig<typeof import('@tanstack/react-router')>()),
  Link: ({ children }: { children: React.ReactNode }) => <a href="/">{children}</a>,
}));

const PRODUCTOS = [
  { id: 1, nombre: 'Leche fresca', sku: 'LEC', unidad: 'litro', perecible: true, precioVenta: 450 },
];

function renderCaja() {
  const qc = new QueryClient({
    defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY, retry: false } },
  });
  qc.setQueryData(qk.productosActivos, PRODUCTOS);
  qc.setQueryData(qk.stock, [{ productoId: 1, disponible: 20000, unidad: 'litro' }]);
  render(
    <QueryClientProvider client={qc}>
      <VentaRapidaPage />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

const cobrar = () =>
  screen.getByRole('button', { name: 'Cobrar y registrar' }) as HTMLButtonElement;

describe('VentaRapidaPage', () => {
  it('el stepper de leche suma 0.5 L y actualiza el subtotal', async () => {
    const user = renderCaja();
    await user.click(screen.getByRole('button', { name: 'Agregar Leche fresca' }));
    const cantidad = screen.getByLabelText('Cantidad de Leche fresca') as HTMLInputElement;
    expect(cantidad.value).toBe('1');

    await user.click(screen.getByRole('button', { name: /Sumar 0[.,]5 L a Leche fresca/ }));
    expect(cantidad.value).toBe('1.5');
    expect(screen.getByTestId('total').textContent).toMatch(/6[.,]75/);
  });

  it('sin cliente deshabilita "Cobrar" mientras el pago no cubra el total', async () => {
    const user = renderCaja();
    expect(cobrar().disabled).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Agregar Leche fresca' }));
    expect(cobrar().disabled).toBe(false); // el monto propuesto es el total

    const monto = screen.getByLabelText('Monto (S/)');
    await user.clear(monto);
    await user.type(monto, '2');
    expect(cobrar().disabled).toBe(true);
    expect(screen.getByRole('status').textContent).toMatch(/Faltan/);
  });

  it('con cliente y "fiado" permite pagar menos', async () => {
    const user = renderCaja();
    await user.click(screen.getByRole('button', { name: 'Agregar Leche fresca' }));
    const monto = screen.getByLabelText('Monto (S/)');
    await user.clear(monto);
    await user.type(monto, '2');
    await user.click(screen.getByRole('button', { name: 'Elegir cliente' }));
    expect(cobrar().disabled).toBe(true);

    await user.click(screen.getByRole('switch', { name: 'Dejar saldo pendiente (fiado)' }));
    expect(cobrar().disabled).toBe(false);
    expect(screen.getByRole('status').textContent).toMatch(/por cobrar/);
  });
});
