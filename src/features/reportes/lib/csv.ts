import { MILESIMAS, UNIDAD_INFO, type Unidad } from '@leche/back/contract';

export type CeldaCsv = string | number | null;

const BOM = '﻿';

/** 12345 céntimos -> "123.45" (punto decimal, sin símbolo ni separador de miles). */
export const solesCsv = (centimos: number): string => {
  const signo = centimos < 0 ? '-' : '';
  const abs = Math.abs(centimos);
  return `${signo}${Math.trunc(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
};

/** Milésimas -> número en su unidad ("1500" -> "1.5"). */
export const cantidadCsv = (milesimas: number): string => String(milesimas / MILESIMAS);

export const unidadCsv = (unidad: Unidad): string => UNIDAD_INFO[unidad].abrev;

function celda(v: CeldaCsv): string {
  const t = v === null ? '' : String(v);
  return /[;"\n\r]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t;
}

/** UTF-8 con BOM (Excel muestra bien las tildes), separador `;` y saltos CRLF. */
export function toCsv(encabezados: string[], filas: CeldaCsv[][]): string {
  return BOM + [encabezados, ...filas].map((f) => f.map(celda).join(';')).join('\r\n');
}

export function descargarCsv(nombre: string, contenido: string): void {
  const url = URL.createObjectURL(new Blob([contenido], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre.endsWith('.csv') ? nombre : `${nombre}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
