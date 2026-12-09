import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchConsultaDocumento } from '@/features/documentos/api/documentos';
import { crearCliente, fetchCliente, fetchClientes } from '../api/clientes';
import { ClienteCombobox, type ClienteOpcion } from './ClienteCombobox';

vi.mock('@/features/documentos/api/documentos', () => ({ fetchConsultaDocumento: vi.fn() }));
vi.mock('../api/clientes', () => ({
  fetchClientes: vi.fn(),
  crearCliente: vi.fn(),
  fetchCliente: vi.fn(),
}));

function Envoltorio({ onChange }: { onChange: (c: ClienteOpcion | null) => void }) {
  const [valor, setValor] = useState<ClienteOpcion | null>(null);
  return (
    <ClienteCombobox
      id="cliente"
      value={valor}
      onChange={(c) => {
        setValor(c);
        onChange(c);
      }}
    />
  );
}

function renderCombobox(onChange = vi.fn()) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <Envoltorio onChange={onChange} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('ClienteCombobox', () => {
  it('lista clientes con teléfono y distrito, y permite elegir uno con el teclado', async () => {
    vi.mocked(fetchClientes).mockResolvedValue({
      items: [
        {
          id: 3,
          nombre: 'Rosa Díaz',
          telefono: '999111222',
          distritoPrincipal: 'Miraflores',
        },
      ],
      nextCursor: null,
    } as never);
    const onChange = vi.fn();
    const user = renderCombobox(onChange);
    await user.click(screen.getByRole('combobox'));

    expect(await screen.findByText('999111222 · Miraflores')).toBeTruthy();
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ id: 3, nombre: 'Rosa Díaz' }));
  });

  it('muestra "Registrar cliente nuevo" y, tras crearlo, lo deja seleccionado', async () => {
    vi.mocked(fetchClientes).mockResolvedValue({ items: [], nextCursor: null } as never);
    vi.mocked(crearCliente).mockResolvedValue({
      id: 9,
      nombre: 'Ana Pérez',
      telefono: null,
      direcciones: [],
      pedidosCount: 0,
    } as never);
    const onChange = vi.fn();
    const user = renderCombobox(onChange);
    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: /Registrar cliente nuevo/ }));

    await user.type(await screen.findByLabelText('Nombre'), 'Ana Pérez');
    await user.click(screen.getByRole('button', { name: 'Guardar cliente' }));

    expect(vi.mocked(crearCliente)).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ id: 9, nombre: 'Ana Pérez' }));
    expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe('Ana Pérez');
  });
});

describe('ClienteCombobox con consulta de documento', () => {
  beforeEach(() => vi.mocked(crearCliente).mockClear());

  it('ofrece "Buscar DNI … y registrar" con 8 dígitos sin coincidencias', async () => {
    vi.mocked(fetchClientes).mockResolvedValue({ items: [], nextCursor: null } as never);
    const user = renderCombobox();
    await user.type(screen.getByRole('combobox'), '12345678');
    expect(
      await screen.findByRole('option', { name: /Buscar DNI 12345678 y registrar/ }),
    ).toBeTruthy();
  });

  it('con un cliente existente, "Usar este cliente" cierra el diálogo y lo selecciona', async () => {
    vi.mocked(fetchClientes).mockResolvedValue({ items: [], nextCursor: null } as never);
    vi.mocked(fetchConsultaDocumento).mockResolvedValue({
      tipo: 'DNI',
      numero: '12345678',
      datos: { nombre: 'ROSA QUISPE' },
      fuente: 'cache',
      existente: { tipo: 'cliente', id: 5, nombre: 'Rosa Quispe', activo: true },
      externoDisponible: true,
    } as never);
    vi.mocked(fetchCliente).mockResolvedValue({
      id: 5,
      nombre: 'Rosa Quispe',
      telefono: null,
      direcciones: [],
    } as never);
    const onChange = vi.fn();
    const user = renderCombobox(onChange);
    await user.type(screen.getByRole('combobox'), '12345678');
    await user.click(await screen.findByRole('option', { name: /Buscar DNI 12345678/ }));

    expect(
      await screen.findByText(/Ya está registrado como cliente/, {}, { timeout: 3000 }),
    ).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Usar este cliente' }));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ id: 5, nombre: 'Rosa Quispe' }),
    );
    expect(vi.mocked(crearCliente)).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByLabelText('Nombre')).toBeNull());
  });
});
