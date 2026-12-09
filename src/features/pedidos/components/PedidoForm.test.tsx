import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { qk } from '@/shared/api/keys';
import type { PedidoDetalle } from '../api/pedidos';
import { PedidoForm } from './PedidoForm';

vi.mock('@/features/clientes/api/clientes', () => ({
  fetchClientes: vi.fn().mockResolvedValue({ items: [], nextCursor: null }),
  fetchCliente: vi.fn(),
  crearCliente: vi.fn(),
}));

const PRODUCTOS = [
  { id: 1, nombre: 'Leche fresca', sku: 'LEC', unidad: 'litro', perecible: true, precioVenta: 450 },
];

// Solo los campos que lee el formulario al editar.
const PEDIDO = {
  id: 7,
  tipoEntrega: 'despacho',
  clienteId: 3,
  clienteNombre: 'Rosa Díaz',
  clienteTelefono: null,
  direccionEntrega: 'Av. Lima 123',
  costoEnvio: 0,
  fechaCompromiso: null,
  descuento: 0,
  notas: null,
  items: [{ productoId: 1, cantidad: 1000, unidad: 'litro' }],
} as unknown as PedidoDetalle;

function renderForm() {
  const qc = new QueryClient({
    defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY, retry: false } },
  });
  qc.setQueryData(qk.productosActivos, PRODUCTOS);
  qc.setQueryData(qk.stock, [{ productoId: 1, disponible: 1000, unidad: 'litro' }]);
  render(
    <QueryClientProvider client={qc}>
      <PedidoForm pedido={PEDIDO} onGuardado={vi.fn()} onCancelar={vi.fn()} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

async function pedirCantidad(user: ReturnType<typeof userEvent.setup>, cantidad: string) {
  const campo = screen.getByLabelText('Cantidad');
  await user.clear(campo);
  await user.type(campo, cantidad);
}

describe('PedidoForm', () => {
  it('calcula el total con descuento y envío (2 L x S/ 4.50 - 1.00 + 3.00 = S/ 11.00)', async () => {
    const user = renderForm();
    await pedirCantidad(user, '2');
    await user.type(screen.getByLabelText('Descuento general (S/)'), '1');
    await user.type(screen.getByLabelText('Costo de envío (S/)'), '3');

    expect(screen.getByTestId('subtotal-0').textContent).toMatch(/9[.,]00/);
    expect(screen.getByTestId('total').textContent).toMatch(/11[.,]00/);
  });

  it('con retiro oculta el costo de envío y no lo suma', async () => {
    const user = renderForm();
    await pedirCantidad(user, '2');
    await user.type(screen.getByLabelText('Costo de envío (S/)'), '3');
    await user.click(screen.getByRole('radio', { name: 'Retiro' }));

    expect(screen.queryByLabelText('Costo de envío (S/)')).toBeNull();
    expect(screen.getByTestId('total').textContent).toMatch(/9[.,]00/);
  });

  it('avisa cuando se pide más que el disponible', async () => {
    const user = renderForm();
    await pedirCantidad(user, '5');

    expect(screen.getByText(/pides más de lo que hay/)).toBeTruthy();
  });
});
