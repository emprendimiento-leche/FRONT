const fmt = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima',
  dateStyle: 'short',
  timeStyle: 'short',
});

/** Fecha ISO UTC -> texto en America/Lima. */
export function formatFecha(iso: string): string {
  return fmt.format(new Date(iso));
}
