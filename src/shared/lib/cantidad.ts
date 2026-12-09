import { MILESIMAS } from '@leche/back/contract';

/** Milésimas -> texto editable sin sufijo ("1500" -> "1.5"). */
export const cantidadATexto = (milesimas: number): string => String(milesimas / MILESIMAS);
