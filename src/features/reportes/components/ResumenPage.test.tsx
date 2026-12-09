import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const resumen = vi.hoisted(() => ({ data: undefined as unknown }));

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: unknown }) => <a href="/x">{children as never}</a>,
}));
vi.mock('../hooks/usePeriodo', () => ({
  usePeriodo: () => ({
    desde: '2026-12-01',
    hasta: '2026-12-09',
    agrupar: 'dia',
    preset: 'este_mes',
    setRango: vi.fn(),
    setAgrupar: vi.fn(),
  }),
}));
vi.mock('./ProductosSemanaChart', () => ({ ProductosSemanaChart: () => null }));
vi.mock('../hooks/useReportes', () => ({
  useResumen: () => ({ isPending: false, isError: false, data: resumen.data }),
}));

import { ResumenPage } from './ResumenPage';

const base = (extra: object) => ({
  desde: '2026-12-01',
  hasta: '2026-12-09',
  ventas: 11200,
  pedidos: 4,
  ticketPromedio: 2800,
  cobradoNeto: 10000,
  ...extra,
});

const datos = (conMargen: boolean) => ({
  periodo: base(conMargen ? { costo: 5000, margen: 6200 } : {}),
  anterior: base({
    ventas: 10000,
    pedidos: 0,
    ...(conMargen ? { costo: 4000, margen: 6000 } : {}),
  }),
  unidades: [],
  porCobrar: 0,
  pedidosAbiertos: {},
  alertas: { lotesPorVencer: 0, lotesVencidos: 0, bajoMinimo: [] },
});

describe('<ResumenPage>', () => {
  it('muestra el margen y las variaciones cuando el usuario es admin', () => {
    resumen.data = datos(true);
    render(<ResumenPage />);
    expect(screen.getByText('Margen')).toBeTruthy();
    expect(screen.getByText('+12 % vs. período anterior')).toBeTruthy();
    // Pedidos pasó de 0 a 4: "Nuevo", nunca infinito.
    expect(screen.getByText('Nuevo')).toBeTruthy();
  });

  it('no renderiza el margen si la API no lo envía', () => {
    resumen.data = datos(false);
    render(<ResumenPage />);
    expect(screen.queryByText('Margen')).toBeNull();
    expect(screen.getByText('Ticket promedio')).toBeTruthy();
  });
});
