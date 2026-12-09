import { describe, expect, it } from 'vitest';
import { agruparPorDefecto, presetDe, rangoDePreset } from './periodo';

const HOY = '2026-12-09';

describe('rangoDePreset', () => {
  it('calcula cada preset con una fecha fija de Lima', () => {
    expect(rangoDePreset('hoy', HOY)).toEqual({ desde: HOY, hasta: HOY });
    expect(rangoDePreset('ultimos7', HOY)).toEqual({ desde: '2026-12-03', hasta: HOY });
    expect(rangoDePreset('este_mes', HOY)).toEqual({ desde: '2026-12-01', hasta: HOY });
    expect(rangoDePreset('mes_anterior', HOY)).toEqual({
      desde: '2026-11-01',
      hasta: '2026-11-30',
    });
    expect(rangoDePreset('este_anio', HOY)).toEqual({ desde: '2026-01-01', hasta: HOY });
  });

  it('"Mes anterior" cruza el año y respeta febrero', () => {
    expect(rangoDePreset('mes_anterior', '2026-01-15')).toEqual({
      desde: '2025-12-01',
      hasta: '2025-12-31',
    });
    expect(rangoDePreset('mes_anterior', '2026-03-02')).toEqual({
      desde: '2026-02-01',
      hasta: '2026-02-28',
    });
  });

  it('presetDe reconoce el preset o cae en personalizado', () => {
    expect(presetDe({ desde: '2026-12-01', hasta: HOY }, HOY)).toBe('este_mes');
    expect(presetDe({ desde: '2026-12-02', hasta: HOY }, HOY)).toBe('personalizado');
  });
});

describe('agruparPorDefecto', () => {
  it('hasta 31 días por día, hasta 6 meses por semana y más por mes', () => {
    expect(agruparPorDefecto({ desde: '2026-12-01', hasta: '2026-12-01' })).toBe('dia');
    expect(agruparPorDefecto({ desde: '2026-12-01', hasta: '2026-12-31' })).toBe('dia');
    expect(agruparPorDefecto({ desde: '2026-12-01', hasta: '2027-01-01' })).toBe('semana');
    expect(agruparPorDefecto({ desde: '2026-01-01', hasta: '2026-06-30' })).toBe('semana');
    expect(agruparPorDefecto({ desde: '2026-01-01', hasta: '2026-12-09' })).toBe('mes');
  });
});
