import {
  diasEntre,
  formatCantidad,
  MILESIMAS,
  sumarDias,
  UNIDAD_INFO,
  type Unidad,
} from '@leche/back/contract';
import { etiquetaSemana } from './etiquetas';

/** Capas que caben con colores validados (--viz-1..4); el resto solo va en la tabla y el CSV. */
export const MAX_CAPAS = 4;
const SEMANAS_MINIMAS = 2;
const SEMANAS_AMPLIADAS = 8;

type Rango = { desde: string; hasta: string };

export type SerieProductosApi = {
  productos: { productoId: number; nombre: string; unidad: string }[];
  serie: { periodo: string; desde: string; hasta: string; cantidades: Record<string, number> }[];
};

/** Rango que consulta el gráfico: el del período, o las últimas 8 semanas si dura menos de 2. */
export function rangoGrafico(periodo: Rango): Rango & { ultimas8: boolean } {
  if (diasEntre(periodo.desde, periodo.hasta) + 1 >= SEMANAS_MINIMAS * 7) {
    return { ...periodo, ultimas8: false };
  }
  return {
    desde: sumarDias(periodo.hasta, -(SEMANAS_AMPLIADAS * 7 - 1)),
    hasta: periodo.hasta,
    ultimas8: true,
  };
}

export type CapaProducto = {
  productoId: number;
  nombre: string;
  unidad: Unidad;
  /** Clave del dato en cada fila del gráfico. */
  clave: string;
  /** "Leche fresca (L)". */
  leyenda: string;
  color: string;
};

export type FilaSemana = {
  desde: string;
  hasta: string;
  etiqueta: string;
  largo: string;
  /** Cantidad (en su unidad, no milésimas) por clave de capa; también `m_<clave>` con las milésimas. */
  [clave: string]: string | number;
};

export type DatosSemanales = {
  /** Todos los productos de la respuesta (tabla y CSV). */
  productos: CapaProducto[];
  /** Los que se dibujan. */
  capas: CapaProducto[];
  filas: FilaSemana[];
  /** `true` si no hubo ventas en ninguna semana. */
  vacio: boolean;
};

/**
 * Convierte la respuesta de la API (milésimas) en filas por semana con cantidades en su unidad.
 * El color depende del `productoId` (orden ascendente), no del ranking de ventas: no cambia
 * al cambiar el período.
 */
export function armarDatosSemanales(api: SerieProductosApi): DatosSemanales {
  const porId = [...api.productos].sort((a, b) => a.productoId - b.productoId);
  const productos: CapaProducto[] = porId.map((p, i) => {
    const unidad = p.unidad as Unidad;
    return {
      productoId: p.productoId,
      nombre: p.nombre,
      unidad,
      clave: `p${p.productoId}`,
      leyenda: `${p.nombre} (${UNIDAD_INFO[unidad].abrev})`,
      color: `var(--viz-${Math.min(i, MAX_CAPAS - 1) + 1})`,
    };
  });
  const filas = api.serie.map((s) => {
    const fila: FilaSemana = {
      desde: s.desde,
      hasta: s.hasta,
      etiqueta: etiquetaSemana(s.desde, true),
      largo: etiquetaSemana(s.desde),
    };
    for (const p of productos) {
      const m = s.cantidades[String(p.productoId)] ?? 0;
      fila[p.clave] = m / MILESIMAS;
      fila[`m_${p.clave}`] = m;
    }
    return fila;
  });
  const capas = productos.slice(0, MAX_CAPAS);
  return {
    productos,
    capas,
    filas,
    vacio: filas.every((f) => productos.every((p) => f[`m_${p.clave}`] === 0)),
  };
}

/** Líneas del tooltip de una semana: una por producto con su unidad ("Leche fresca: 42,5 L"). Sin total. */
export function lineasTooltip(fila: FilaSemana, capas: CapaProducto[]) {
  return capas.map((c) => ({
    clave: c.clave,
    color: c.color,
    texto: `${c.nombre}: ${formatCantidad(Number(fila[`m_${c.clave}`] ?? 0), c.unidad)}`,
  }));
}

export const ariaLabelSerie = (d: DatosSemanales, nota: string): string => {
  const primera = d.filas[0];
  const ultima = d.filas[d.filas.length - 1];
  const rango =
    primera && ultima ? ` del ${primera.largo.toLowerCase()} al ${ultima.largo.toLowerCase()}` : '';
  return `Cantidad vendida por producto, semana a semana${rango}. Productos: ${d.capas
    .map((c) => c.leyenda)
    .join(', ')}. ${nota} Los mismos datos están en la tabla siguiente.`;
};
