const fmt = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima',
  dateStyle: 'short',
  timeStyle: 'short',
});

/** Fecha ISO UTC (instante) -> texto en America/Lima. */
export function formatFecha(iso: string): string {
  return fmt.format(new Date(iso));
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
