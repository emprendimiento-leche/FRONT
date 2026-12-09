import { hoyLima } from '@leche/back/contract';

/** Partes de un instante en America/Lima; se arma a mano para tener un único formato en todo el sistema. */
const partes = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function partesLima(instante: number) {
  const p = Object.fromEntries(
    partes.formatToParts(new Date(instante)).map((x) => [x.type, x.value]),
  );
  return {
    y: p.year ?? '',
    m: p.month ?? '',
    d: p.day ?? '',
    hh: p.hour ?? '',
    mm: p.minute ?? '',
  };
}

/** Fecha ISO UTC (instante) -> "dd/mm/aaaa hh:mm" (24 h) en America/Lima. */
export function formatFecha(iso: string): string {
  const { y, m, d, hh, mm } = partesLima(new Date(iso).getTime());
  return `${d}/${m}/${y} ${hh}:${mm}`;
}

/** "Para hoy" / "Para mañana" / "Para el 12/12" según la fecha de compromiso (YYYY-MM-DD). */
export function etiquetaCompromiso(fecha: string, ahora: number = Date.now()): string {
  const hoy = hoyLima(new Date(ahora));
  if (fecha === hoy) return 'Para hoy';
  const [y = 0, m = 1, d = 1] = hoy.split('-').map(Number);
  const manana = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  if (fecha === manana) return 'Para mañana';
  return `Para el ${fecha.slice(8, 10)}/${fecha.slice(5, 7)}`;
}

/**
 * Fecha de negocio YYYY-MM-DD -> "dd/mm/aaaa". Se formatea por componentes: pasarla por
 * `new Date('YYYY-MM-DD')` la interpreta en UTC y en Lima la muestra un día antes.
 */
export function formatFechaNegocio(fecha: string): string {
  const [y, m, d] = fecha.split('-');
  return `${d}/${m}/${y}`;
}

/** "vence hoy" / "en 3 días" / "vencido hace 2 días" según los días que faltan. */
export function textoVencimiento(dias: number): string {
  if (dias === 0) return 'vence hoy';
  const n = Math.abs(dias);
  const plural = n === 1 ? 'día' : 'días';
  return dias > 0 ? `en ${n} ${plural}` : `vencido hace ${n} ${plural}`;
}

/** Antigüedad corta de un instante: "hace 5 min", "hace 3 h", "hace 2 d". */
export function antiguedad(iso: string, ahora: number = Date.now()): string {
  const min = Math.max(0, Math.floor((ahora - new Date(iso).getTime()) / 60_000));
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  if (min < 60 * 24) return `hace ${Math.floor(min / 60)} h`;
  return `hace ${Math.floor(min / (60 * 24))} d`;
}

/** Días completos transcurridos desde un instante. */
export function diasDesde(iso: string, ahora: number = Date.now()): number {
  return Math.max(0, Math.floor((ahora - new Date(iso).getTime()) / 86_400_000));
}
