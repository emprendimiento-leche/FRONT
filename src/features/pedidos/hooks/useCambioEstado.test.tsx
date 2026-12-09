import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { qk } from '@/shared/api/keys';
import { cambiarEstadoPedido } from '../api/pedidos';
import { confirmacionDe, useCambioEstado } from './useCambioEstado';

vi.mock('../api/pedidos', () => ({ cambiarEstadoPedido: vi.fn().mockResolvedValue({}) }));

function Prueba() {
  const { solicitar, dialogos } = useCambioEstado();
  return (
    <>
      <button
        type="button"
        onClick={() =>
          solicitar(
            { id: 9, tipo: 'despacho', estado: 'pendiente', total: 5000, totalPagado: 2000 },
            'cancelado',
          )
        }
      >
        Cancelar con pagos
      </button>
      <button
        type="button"
        onClick={() => solicitar({ id: 7, tipo: 'despacho', estado: 'enviado' }, 'preparado')}
      >
        Devolver
      </button>
      {dialogos}
    </>
  );
}

describe('cambio de estado', () => {
  it('pide confirmación según la transición', () => {
    expect(confirmacionDe('enviado', 'preparado')).toBe('nota');
    expect(confirmacionDe('pendiente', 'cancelado')).toBe('cancelar');
    expect(confirmacionDe('enviado', 'entregado')).toBe('stock');
    expect(confirmacionDe('listo_retiro', 'retirado')).toBe('stock');
    expect(confirmacionDe('pendiente', 'confirmado')).toBeNull();
  });

  it('enviado -> preparado exige una nota', async () => {
    const qc = new QueryClient({
      defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY, retry: false } },
    });
    qc.setQueryData(qk.me, { rol: 'ventas' });
    render(
      <QueryClientProvider client={qc}>
        <Prueba />
      </QueryClientProvider>,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Devolver' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar' }));

    expect(await screen.findByText('Escribe el motivo para continuar')).toBeTruthy();
    expect(vi.mocked(cambiarEstadoPedido)).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Motivo'), 'Cliente no estaba');
    await user.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(vi.mocked(cambiarEstadoPedido)).toHaveBeenCalledWith(7, {
      estado: 'preparado',
      nota: 'Cliente no estaba',
    });
  });

  it('cancelar con pagos avisa que hay que devolver y no llama a la API', async () => {
    vi.mocked(cambiarEstadoPedido).mockClear();
    const qc = new QueryClient({
      defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY, retry: false } },
    });
    qc.setQueryData(qk.me, { rol: 'ventas' });
    render(
      <QueryClientProvider client={qc}>
        <Prueba />
      </QueryClientProvider>,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Cancelar con pagos' }));

    expect(await screen.findByText(/Primero registra la devolución de S\/\s20[.,]00/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cancelar pedido' })).toBeNull();
    expect(vi.mocked(cambiarEstadoPedido)).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Registrar devolución' }));
    expect(await screen.findByLabelText('Monto (S/)')).toBeTruthy();
    expect(vi.mocked(cambiarEstadoPedido)).not.toHaveBeenCalled();
  });
});
