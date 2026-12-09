import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InicioPage } from './InicioPage';

const estado = vi.hoisted(() => ({
  me: undefined as { nombre: string; rol: string } | undefined,
  config: undefined as { nombre_negocio: string } | undefined,
}));

vi.mock('../hooks/useMe', () => ({
  useMe: () => ({ data: estado.me }),
  useConfig: () => ({ data: estado.config }),
}));
// Los bloques de datos no se prueban aquí: solo el encabezado de bienvenida.
vi.mock('@tanstack/react-router', () => ({ Link: () => null }));
vi.mock('@/features/compras/hooks/useCompras', () => ({ usePorPedir: () => ({ data: [] }) }));
vi.mock('@/features/inventario/hooks/useInventario', () => ({
  useLotes: () => ({ isPending: true }),
  useStock: () => ({ isPending: true }),
}));
vi.mock('@/features/reportes/hooks/useReportes', () => ({
  useCobros: () => ({ isPending: true }),
  useResumen: () => ({ isPending: true }),
}));

describe('<InicioPage> bienvenida', () => {
  beforeEach(() => {
    estado.me = undefined;
    estado.config = undefined;
  });

  it('saluda con el primer nombre y el nombre del negocio', () => {
    estado.me = { nombre: 'María Fernanda Quispe', rol: 'bodega' };
    estado.config = { nombre_negocio: 'Mi Tienda' };
    render(<InicioPage />);
    expect(screen.getByRole('heading', { name: '¡Hola, María!' })).toBeTruthy();
    expect(screen.getByText(/Te damos la bienvenida a Mi Tienda\./)).toBeTruthy();
  });

  it('sin usuario ni negocio usa "¡Hola!" y OSBYN', () => {
    render(<InicioPage />);
    expect(screen.getByRole('heading', { name: '¡Hola!' })).toBeTruthy();
    expect(screen.getByText(/Te damos la bienvenida a OSBYN\./)).toBeTruthy();
  });
});
