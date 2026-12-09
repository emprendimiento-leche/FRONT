import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmarDesactivacion } from './ConfirmarDesactivacion';

describe('<ConfirmarDesactivacion>', () => {
  it('pide confirmación y solo desactiva al aceptar', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ConfirmarDesactivacion entidad="el producto" nombre="Queso" onConfirm={onConfirm} />);

    await user.click(screen.getByRole('button', { name: 'Desactivar' }));
    const dialogo = await screen.findByRole('alertdialog');
    expect(dialogo.textContent).toContain('conserva todo su historial');
    expect(onConfirm).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onConfirm).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Desactivar' }));
    const abierto = await screen.findByRole('alertdialog');
    await user.click(within(abierto).getByRole('button', { name: 'Desactivar' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
