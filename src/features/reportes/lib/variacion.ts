export type Variacion =
  | { tipo: 'sube' | 'baja'; pct: number; texto: string }
  | { tipo: 'igual' | 'nuevo' | 'vacio'; texto: string };

/** Variación porcentual frente al período anterior. Con anterior 0 no hay porcentaje: "Nuevo". */
export function variacion(actual: number, anterior: number): Variacion {
  if (anterior === 0) {
    return actual === 0
      ? { tipo: 'vacio', texto: 'Sin movimiento' }
      : { tipo: 'nuevo', texto: 'Nuevo' };
  }
  const pct = Math.round(((actual - anterior) / Math.abs(anterior)) * 100);
  if (pct === 0) return { tipo: 'igual', texto: '0 % vs. período anterior' };
  const signo = pct > 0 ? '+' : '−';
  return {
    tipo: pct > 0 ? 'sube' : 'baja',
    pct,
    texto: `${signo}${Math.abs(pct)} % vs. período anterior`,
  };
}
