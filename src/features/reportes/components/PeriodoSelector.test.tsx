import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PeriodoSelector } from './PeriodoSelector';

function montar(preset: 'este_mes' | 'hoy' = 'este_mes') {
  const setRango = vi.fn();
  const setAgrupar = vi.fn();
  render(
    <PeriodoSelector
      mostrarAgrupar
      periodo={{
        desde: '2026-12-01',
        hasta: '2026-12-09',
        agrupar: 'dia',
        preset,
        setRango,
        setAgrupar,
      }}
    />,
  );
  return { setRango, setAgrupar };
}

describe('<PeriodoSelector>', () => {
  beforeEach(() => {
    // 22:00 en Lima del 9/12/2026 (ya es 10/12 en UTC).
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-10T03:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('"Este mes" y "Mes anterior" usan el día de Lima', () => {
    const { setRango } = montar();
    fireEvent.change(screen.getByLabelText('Período'), { target: { value: 'este_mes' } });
    expect(setRango).toHaveBeenLastCalledWith({ desde: '2026-12-01', hasta: '2026-12-09' });
    fireEvent.change(screen.getByLabelText('Período'), { target: { value: 'mes_anterior' } });
    expect(setRango).toHaveBeenLastCalledWith({ desde: '2026-11-01', hasta: '2026-11-30' });
  });

  it('"Personalizado" muestra las dos fechas', () => {
    montar();
    expect(screen.queryByLabelText('Desde')).toBeNull();
    fireEvent.change(screen.getByLabelText('Período'), { target: { value: 'personalizado' } });
    expect(screen.getByLabelText('Desde')).toHaveProperty('value', '2026-12-01');
    expect(screen.getByLabelText('Hasta')).toHaveProperty('value', '2026-12-09');
  });

  it('permite cambiar la agrupación', () => {
    const { setAgrupar } = montar();
    fireEvent.change(screen.getByLabelText('Agrupar'), { target: { value: 'semana' } });
    expect(setAgrupar).toHaveBeenCalledWith('semana');
  });
});
