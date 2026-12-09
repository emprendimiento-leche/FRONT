import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { qk } from '@/shared/api/keys';
import { CompraForm } from './CompraForm';

const PRODUCTOS = [
  { id: 1, nombre: 'Leche fresca', sku: 'LEC', unidad: 'litro', perecible: true },
  { id: 2, nombre: 'Queso fresco', sku: 'QUE', unidad: 'unidad', perecible: true },
];

function renderForm() {
  const qc = new QueryClient();
  qc.setQueryData(qk.productosActivos, PRODUCTOS);
  qc.setQueryData(qk.proveedoresActivos, [{ id: 1, nombre: 'Granja Sol' }]);
  render(
    <QueryClientProvider client={qc}>
      <CompraForm onCreada={vi.fn()} onCancelar={vi.fn()} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

async function elegirProducto(user: ReturnType<typeof userEvent.setup>, nombre: string) {
  await user.click(screen.getByRole('combobox', { name: 'Producto' }));
  await user.click(await screen.findByRole('option', { name: nombre }));
}

describe('CompraForm', () => {
  it('calcula subtotal y total en vivo (50.5 L x S/ 3.00 = S/ 151.50)', async () => {
    const user = renderForm();
    await elegirProducto(user, 'Leche fresca');
    await user.type(screen.getByLabelText('Cantidad'), '50.5');
    await user.type(screen.getByLabelText(/Costo por litro/), '3.00');

    expect(screen.getByTestId('subtotal-0').textContent).toMatch(/151[.,]50/);
    expect(screen.getByTestId('total').textContent).toMatch(/151[.,]50/);
  });

  it('rechaza decimales en un producto por unidad', async () => {
    const user = renderForm();
    await elegirProducto(user, 'Queso fresco');
    await user.type(screen.getByLabelText('Cantidad'), '1.5');
    await user.type(screen.getByLabelText(/Costo por unidad/), '10');
    await user.click(screen.getByRole('button', { name: 'Registrar compra' }));

    expect(await screen.findByText('Este producto solo admite cantidades enteras')).toBeTruthy();
  });

  it('exige vencimiento en un producto perecible', async () => {
    const user = renderForm();
    await elegirProducto(user, 'Leche fresca');
    await user.type(screen.getByLabelText('Cantidad'), '10');
    await user.type(screen.getByLabelText(/Costo por litro/), '3');
    await user.click(screen.getByRole('button', { name: 'Registrar compra' }));

    const alertas = await screen.findAllByRole('alert');
    expect(alertas.some((a) => within(a).queryByText('El vencimiento es obligatorio'))).toBe(true);
  });
});
