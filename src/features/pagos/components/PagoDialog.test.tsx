import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PagoDialog } from './PagoDialog';

vi.mock('../api/pagos', () => ({ registrarPago: vi.fn().mockResolvedValue({}) }));

function renderDialogo() {
  const qc = new QueryClient();
  render(
    <QueryClientProvider client={qc}>
      <PagoDialog
        open
        onOpenChange={vi.fn()}
        tipo="pago"
        pedido={{ id: 7, total: 5000, totalPagado: 0 }}
      />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('PagoDialog', () => {
  it('propone el saldo y calcula el vuelto en efectivo', async () => {
    const user = renderDialogo();
    expect((screen.getByLabelText('Monto (S/)') as HTMLInputElement).value).toBe('50.00');

    await user.type(screen.getByLabelText('Recibido (S/, opcional)'), '60');
    expect(screen.getByTestId('vuelto').textContent).toMatch(/10[.,]00/);
  });

  it('pide el n.º de operación solo con Yape, Plin o transferencia', async () => {
    const user = renderDialogo();
    expect(screen.queryByLabelText('N.º de operación')).toBeNull();

    for (const metodo of ['Yape', 'Plin', 'Transferencia']) {
      await user.click(screen.getByRole('radio', { name: metodo }));
      expect(screen.getByLabelText('N.º de operación')).toBeTruthy();
    }
    for (const metodo of ['Tarjeta', 'Otro', 'Efectivo']) {
      await user.click(screen.getByRole('radio', { name: metodo }));
      expect(screen.queryByLabelText('N.º de operación')).toBeNull();
    }
  });
});
