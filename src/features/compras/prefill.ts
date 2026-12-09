import { cantidadATexto } from '@/shared/lib/cantidad';

export type PedirItem = { productoId: number; cantidad: number };

/** Faltantes en milésimas -> `?pedir=3:1.5,7:10` (solo los positivos). */
export function codificarPedir(items: PedirItem[]): string | undefined {
  const texto = items
    .filter((i) => i.cantidad > 0)
    .map((i) => `${i.productoId}:${cantidadATexto(i.cantidad)}`)
    .join(',');
  return texto === '' ? undefined : texto;
}

/** `?pedir=` -> productos con su cantidad en texto; lo mal formado se ignora. */
export function leerPedir(texto: string | undefined): { productoId: number; cantidad: string }[] {
  if (!texto) return [];
  return texto.split(',').flatMap((par) => {
    const [id, cantidad] = par.split(':');
    const productoId = Number(id);
    if (!Number.isInteger(productoId) || productoId <= 0) return [];
    if (!cantidad || !(Number(cantidad) > 0)) return [];
    return [{ productoId, cantidad }];
  });
}
