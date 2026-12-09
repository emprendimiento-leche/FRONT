import type { Agrupacion } from '@leche/back/contract';
import { formatFechaNegocio } from '@/shared/lib/dates';

const ddmm = (f: string) => `${f.slice(8, 10)}/${f.slice(5, 7)}`;
const mes = (f: string, conAnio: boolean) =>
  new Date(`${f}T00:00:00Z`)
    .toLocaleDateString('es-PE', {
      month: 'short',
      ...(conAnio ? { year: 'numeric' as const } : {}),
      timeZone: 'UTC',
    })
    .replace('.', '');

/** Etiqueta de un período; la corta es para los ejes de los gráficos en móvil. */
export function etiquetaPeriodo(
  p: { desde: string; hasta: string },
  agrupar: Agrupacion,
  corta = false,
): string {
  if (agrupar === 'dia') return corta ? ddmm(p.desde) : formatFechaNegocio(p.desde);
  if (agrupar === 'mes') return mes(p.desde, !corta);
  return corta ? ddmm(p.desde) : `${formatFechaNegocio(p.desde)} – ${formatFechaNegocio(p.hasta)}`;
}

/** "2 dic" para el eje; "Sem. del 2 dic" para tooltip y tabla. */
export function etiquetaSemana(desde: string, corta = false): string {
  const dia = Number(desde.slice(8, 10));
  const m = new Date(`${desde}T00:00:00Z`)
    .toLocaleDateString('es-PE', { month: 'short', timeZone: 'UTC' })
    .replace('.', '')
    .toLowerCase();
  return corta ? `${dia} ${m}` : `Sem. del ${dia} ${m}`;
}

export const TIPO_ENTREGA_LABEL = {
  despacho: 'Despacho',
  retiro: 'Retiro',
  mostrador: 'Mostrador',
} as const;

/** % con un decimal solo si hace falta: 12.5 -> "12,5 %". */
export const formatPct = (pct: number): string =>
  `${pct.toLocaleString('es-PE', { maximumFractionDigits: 1 })} %`;
