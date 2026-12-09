import { AGRUPACIONES, type Agrupacion, FECHA_REGEX, hoyLima } from '@leche/back/contract';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { z } from 'zod';
import {
  agruparPorDefecto,
  type Preset,
  presetDe,
  rangoDePreset,
  rangoValido,
} from '../lib/periodo';

/** Search params de /reportes: el período vive en la URL (se conserva entre pestañas y se comparte). */
export const periodoSearch = z.object({
  desde: z.string().regex(FECHA_REGEX).optional().catch(undefined),
  hasta: z.string().regex(FECHA_REGEX).optional().catch(undefined),
  agrupar: z.enum(AGRUPACIONES).optional().catch(undefined),
});

export type Periodo = {
  desde: string;
  hasta: string;
  agrupar: Agrupacion;
  preset: Preset;
  agruparPorDefecto: Agrupacion;
  setRango: (r: { desde: string; hasta: string }) => void;
  setAgrupar: (a: Agrupacion) => void;
};

/** Período activo; sin parámetros válidos en la URL usa `presetDefecto`. */
export function usePeriodo(presetDefecto: 'hoy' | 'este_mes'): Periodo {
  const search = useSearch({ from: '/reportes' });
  const navigate = useNavigate();
  const hoy = hoyLima();

  const defecto = rangoDePreset(presetDefecto, hoy);
  const pedido = search.desde && search.hasta ? { desde: search.desde, hasta: search.hasta } : null;
  const rango = pedido && rangoValido(pedido) ? pedido : defecto;
  const porDefecto = agruparPorDefecto(rango);

  return {
    ...rango,
    agrupar: search.agrupar ?? porDefecto,
    preset: presetDe(rango, hoy),
    agruparPorDefecto: porDefecto,
    // Al cambiar el rango se vuelve a deducir la agrupación.
    setRango: (r) =>
      void navigate({
        to: '.',
        search: (prev: object) => ({ ...prev, desde: r.desde, hasta: r.hasta, agrupar: undefined }),
        replace: true,
      }),
    setAgrupar: (a) =>
      void navigate({
        to: '.',
        search: (prev: object) => ({ ...prev, agrupar: a }),
        replace: true,
      }),
  };
}
