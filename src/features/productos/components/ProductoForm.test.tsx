import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { qk } from '@/shared/api/keys';
import { ProductoForm } from './ProductoForm';

function renderForm() {
  const qc = new QueryClient();
  qc.setQueryData(qk.categorias, { items: [], nextCursor: null });
  return render(
    <QueryClientProvider client={qc}>
      <ProductoForm onDone={vi.fn()} />
    </QueryClientProvider>,
  );
}

describe('ProductoForm', () => {
  it('muestra un error en español con un precio inválido', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.type(screen.getByLabelText('Código'), 'LEC-1');
    await user.type(screen.getByLabelText('Nombre'), 'Leche');
    await user.type(screen.getByLabelText('Precio de venta (S/)'), '4.567');
    await user.click(screen.getByRole('button', { name: 'Crear producto' }));

    const alerta = await screen.findByText(/Ingresa un monto en soles válido/);
    expect(alerta.textContent).toBe('Ingresa un monto en soles válido, con máximo 2 decimales');
  });

  it('exige los campos obligatorios', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect((await screen.findAllByText('Requerido')).length).toBeGreaterThanOrEqual(2);
  });
});
