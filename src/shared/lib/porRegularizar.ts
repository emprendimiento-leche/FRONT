import { formatCantidad, UNIDADES } from '@leche/back/contract';
import { toast } from 'sonner';

type PorRegularizar = { nombre: string; unidad: string; cantidad: number }[];

const cantidadDe = ({ cantidad, unidad }: PorRegularizar[number]) => {
  const u = UNIDADES.find((x) => x === unidad);
  return u ? formatCantidad(cantidad, u) : String(cantidad / 1000);
};

/** Texto del aviso de venta sin lote; `null` si todo tuvo lote. */
export function textoPorRegularizar(items: PorRegularizar): string | null {
  if (items.length === 0) return null;
  const detalle = items.map((i) => `${i.nombre} (${cantidadDe(i)})`).join(', ');
  return `Vendido sin stock: ${detalle}. Se regulariza al registrar la compra.`;
}

/** Avisa (sin bloquear) lo vendido sin lote suficiente. */
export function avisarPorRegularizar(items: PorRegularizar) {
  const texto = textoPorRegularizar(items);
  if (texto) toast.warning(texto, { duration: 10_000 });
}
