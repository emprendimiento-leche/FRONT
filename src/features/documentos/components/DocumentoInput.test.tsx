import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ClienteForm } from '@/features/clientes/components/ClienteForm';
import { ApiError } from '@/shared/api/client';

// Función simple (no vi.fn): los rechazos de un vi.fn se reportan como errores sin capturar.
const api = vi.hoisted(() => ({
  llamadas: 0,
  responder: (): Promise<unknown> => Promise.resolve(undefined),
}));
vi.mock('../api/documentos', () => ({
  fetchConsultaDocumento: () => {
    api.llamadas++;
    return api.responder();
  },
}));
vi.mock('@/features/clientes/api/clientes', () => ({
  crearCliente: vi.fn(),
  actualizarCliente: vi.fn(),
  fetchClientes: vi.fn(),
  fetchCliente: vi.fn(),
}));

const respuesta = (extra: object = {}) =>
  ({
    tipo: 'DNI',
    numero: '70123456',
    datos: { nombre: 'JUAN PEREZ' },
    fuente: 'demo',
    existente: null,
    externoDisponible: true,
    ...extra,
  }) as never;

function renderForm() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <ClienteForm onDone={() => {}} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

async function elegirTipo(user: ReturnType<typeof userEvent.setup>, tipo: string) {
  await user.click(screen.getByRole('combobox', { name: 'Documento' }));
  await user.click(await screen.findByRole('option', { name: tipo }));
}

describe('DocumentoInput en ClienteForm', () => {
  beforeEach(() => {
    api.llamadas = 0;
  });

  it('no consulta con un DNI de 7 dígitos', async () => {
    const user = renderForm();
    await elegirTipo(user, 'DNI');
    await user.type(screen.getByLabelText('Número'), '7012345');
    await new Promise((r) => setTimeout(r, 600));
    expect(api.llamadas).toBe(0);
  });

  it('no consulta un RUC con dígito verificador inválido y avisa', async () => {
    const user = renderForm();
    await elegirTipo(user, 'RUC');
    await user.type(screen.getByLabelText('Número'), '20123456780');
    expect(await screen.findByText('RUC inválido: revisa los dígitos')).toBeTruthy();
    await new Promise((r) => setTimeout(r, 600));
    expect(api.llamadas).toBe(0);
  });

  it('rellena el nombre vacío con los datos consultados', async () => {
    api.responder = () => Promise.resolve(respuesta());
    const user = renderForm();
    await elegirTipo(user, 'DNI');
    await user.type(screen.getByLabelText('Número'), '70123456');
    await waitFor(
      () => expect((screen.getByLabelText('Nombre') as HTMLInputElement).value).toBe('JUAN PEREZ'),
      {
        timeout: 3000,
      },
    );
    expect(screen.getByText(/Encontrado: JUAN PEREZ/)).toBeTruthy();
  });

  it('no sobrescribe un nombre escrito a mano sin preguntar', async () => {
    api.responder = () => Promise.resolve(respuesta());
    const user = renderForm();
    await user.type(screen.getByLabelText('Nombre'), 'Juancho');
    await elegirTipo(user, 'DNI');
    await user.type(screen.getByLabelText('Número'), '70123456');
    const reemplazar = await screen.findByRole('button', { name: 'Reemplazar' }, { timeout: 4000 });
    expect((screen.getByLabelText('Nombre') as HTMLInputElement).value).toBe('Juancho');
    await user.click(reemplazar);
    expect((screen.getByLabelText('Nombre') as HTMLInputElement).value).toBe('JUAN PEREZ');
  });

  it('muestra "No encontrado" ante un 404', async () => {
    api.responder = () => Promise.reject(new ApiError('DOCUMENTO_NO_ENCONTRADO', 'No existe', 404));
    const user = renderForm();
    await elegirTipo(user, 'DNI');
    await user.type(screen.getByLabelText('Número'), '70123456');
    expect(await screen.findByText('No encontrado', {}, { timeout: 3000 })).toBeTruthy();
  });
});
