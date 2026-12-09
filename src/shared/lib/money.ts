const formatter = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });

/** 450 -> "S/ 4.50". */
export function formatSoles(centimos: number): string {
  return formatter.format(centimos / 100);
}

const SOLES = /^(\d{1,9})(?:[.,](\d{1,2}))?$/;

/** ¿El texto es un monto en soles válido (sin negativos ni más de 2 decimales)? */
export function esSolesValido(texto: string): boolean {
  return SOLES.test(texto.trim());
}

/** '4.5' -> 450. Sin floats. Lanza RangeError si el texto no es válido. */
export function solesToCentimos(texto: string): number {
  const m = SOLES.exec(texto.trim());
  if (!m) throw new RangeError('Monto inválido');
  const [, enteros = '0', decimales = ''] = m;
  return Number(enteros) * 100 + Number(decimales.padEnd(2, '0'));
}

/** 450 -> '4.50' (para campos de formulario). */
export function centimosToSolesInput(centimos: number): string {
  const entero = Math.trunc(centimos / 100);
  const resto = Math.abs(centimos % 100);
  return `${entero}.${String(resto).padStart(2, '0')}`;
}
