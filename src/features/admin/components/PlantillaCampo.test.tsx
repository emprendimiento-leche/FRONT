import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { PlantillaCampo } from './PlantillaCampo';

function Prueba() {
  const [v, setV] = useState('Hola {cliente}');
  return <PlantillaCampo clave="wa_entregado" value={v} onChange={setV} nombreNegocio="Lácteos" />;
}

describe('<PlantillaCampo>', () => {
  it('la vista previa se actualiza al escribir', async () => {
    render(<Prueba />);
    const user = userEvent.setup();
    expect(screen.getByRole('status').textContent).toBe('Hola María');
    await user.type(screen.getByRole('textbox'), ', tu pedido #{{pedido}');
    expect(screen.getByRole('status').textContent).toBe('Hola María, tu pedido #123');
  });

  it('tocar un chip inserta el placeholder en el cursor', async () => {
    render(<Prueba />);
    const user = userEvent.setup();
    const campo = screen.getByRole('textbox') as HTMLTextAreaElement;
    await user.click(campo);
    campo.setSelectionRange(4, 4);
    await user.click(screen.getByRole('button', { name: 'Insertar Nombre del negocio' }));
    expect(campo.value).toBe('Hola{negocio} {cliente}');
    expect(screen.getByRole('status').textContent).toBe('HolaLácteos María');
  });

  it('restaura el texto predeterminado', async () => {
    render(<Prueba />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Restaurar texto predeterminado/ }));
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toContain('fue entregado');
  });
});
