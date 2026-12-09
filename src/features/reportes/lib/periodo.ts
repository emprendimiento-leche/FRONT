import { type Agrupacion, diasEntre, MAX_DIAS_REPORTE, sumarDias } from '@leche/back/contract';

export const PRESETS = [
  'hoy',
  'ultimos7',
  'este_mes',
  'mes_anterior',
  'este_anio',
  'personalizado',
] as const;
export type Preset = (typeof PRESETS)[number];

export const PRESET_LABEL: Record<Preset, string> = {
  hoy: 'Hoy',
  ultimos7: 'Últimos 7 días',
  este_mes: 'Este mes',
  mes_anterior: 'Mes anterior',
  este_anio: 'Este año',
  personalizado: 'Personalizado',
};

export type Rango = { desde: string; hasta: string };

/** Rango de un preset (días de Lima). `personalizado` no tiene rango propio. */
export function rangoDePreset(preset: Exclude<Preset, 'personalizado'>, hoy: string): Rango {
  const primeroDelMes = `${hoy.slice(0, 7)}-01`;
  switch (preset) {
    case 'hoy':
      return { desde: hoy, hasta: hoy };
    case 'ultimos7':
      return { desde: sumarDias(hoy, -6), hasta: hoy };
    case 'este_mes':
      return { desde: primeroDelMes, hasta: hoy };
    case 'mes_anterior': {
      const ultimo = sumarDias(primeroDelMes, -1);
      return { desde: `${ultimo.slice(0, 7)}-01`, hasta: ultimo };
    }
    case 'este_anio':
      return { desde: `${hoy.slice(0, 4)}-01-01`, hasta: hoy };
  }
}

/** Preset que coincide con el rango, o `personalizado`. */
export function presetDe(rango: Rango, hoy: string): Preset {
  for (const p of PRESETS) {
    if (p === 'personalizado') continue;
    const r = rangoDePreset(p, hoy);
    if (r.desde === rango.desde && r.hasta === rango.hasta) return p;
  }
  return 'personalizado';
}

/** Hasta 31 días por día; hasta 6 meses por semana; más, por mes. */
export function agruparPorDefecto({ desde, hasta }: Rango): Agrupacion {
  const dias = diasEntre(desde, hasta) + 1;
  if (dias <= 31) return 'dia';
  if (dias <= 186) return 'semana';
  return 'mes';
}

export function rangoValido({ desde, hasta }: Rango): boolean {
  const dias = diasEntre(desde, hasta) + 1;
  return dias >= 1 && dias <= MAX_DIAS_REPORTE;
}
