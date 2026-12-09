import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/client';
import { EstadoError } from './Estados';

describe('<EstadoError>', () => {
  it('muestra mensaje claro, "Reintentar" y el detalle técnico oculto', async () => {
    const onRetry = vi.fn();
    render(
      <EstadoError error={new ApiError('INTERNAL', 'D1_ERROR boom', 500)} onRetry={onRetry} />,
    );
    expect(screen.getByText(/Revisa tu conexión e intenta de nuevo/)).toBeTruthy();
    expect(screen.getByText('D1_ERROR boom').closest('details')?.open).toBe(false);
    expect(screen.getByText('Ver detalle')).toBeTruthy();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalled();
  });
});
