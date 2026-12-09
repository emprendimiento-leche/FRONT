import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { qk } from '@/shared/api/keys';
import { UsuariosPage } from './UsuariosPage';

vi.mock('../api/admin', () => ({ fetchUsuarios: vi.fn() }));

const usuarios = [
  {
    id: 1,
    email: 'admin@leche.local',
    nombre: 'Ana Admin',
    rol: 'admin',
    activo: true,
    debeCambiarPassword: false,
  },
  {
    id: 2,
    email: 'ventas@leche.local',
    nombre: 'Vera Ventas',
    rol: 'ventas',
    activo: true,
    debeCambiarPassword: true,
  },
];

describe('<UsuariosPage>', () => {
  it('no ofrece desactivar al usuario actual, que aparece como "Tú"', () => {
    const qc = new QueryClient({
      defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY } },
    });
    qc.setQueryData(qk.me, {
      id: 1,
      email: 'admin@leche.local',
      nombre: 'Ana Admin',
      rol: 'admin',
    });
    qc.setQueryData(qk.usuarios, usuarios);
    render(
      <QueryClientProvider client={qc}>
        <UsuariosPage />
      </QueryClientProvider>,
    );
    const filas = screen.getAllByRole('listitem');
    const yo = filas.find((f) => within(f).queryByText('Ana Admin'));
    const otro = filas.find((f) => within(f).queryByText('Vera Ventas'));
    if (!yo || !otro) throw new Error('faltan filas');
    expect(within(yo).getByText('Tú')).toBeTruthy();
    expect(within(yo).queryByRole('button', { name: /Más acciones/ })).toBeNull();
    expect(within(otro).getByRole('button', { name: /Más acciones de Vera Ventas/ })).toBeTruthy();
    expect(within(otro).getByText('Debe cambiar contraseña')).toBeTruthy();
    expect(within(yo).queryByText('Debe cambiar contraseña')).toBeNull();
  });
});
