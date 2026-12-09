import { useState } from 'react';
import type { Producto } from '../components/ProductosVenta';
import { CANTIDAD_INICIAL, type LineaVenta, pasoDe, sumarCantidad } from '../nuevaVenta';

/** Líneas de la venta: tocar un producto suma un paso; con el mínimo, "−" quita la línea. */
export function useLineasVenta() {
  const [lineas, setLineas] = useState<LineaVenta[]>([]);

  const agregar = (p: Producto) =>
    setLineas((act) => {
      const i = act.findIndex((l) => l.productoId === p.id);
      if (i < 0) return [...act, { productoId: p.id, cantidad: CANTIDAD_INICIAL }];
      return act.map((l, j) =>
        j === i
          ? { ...l, cantidad: sumarCantidad(l.cantidad, p.unidad, pasoDe(p.unidad)) ?? l.cantidad }
          : l,
      );
    });
  const mover = (p: Producto, signo: 1 | -1) =>
    setLineas((act) =>
      act.flatMap((l) => {
        if (l.productoId !== p.id) return [l];
        const c = sumarCantidad(l.cantidad, p.unidad, signo * pasoDe(p.unidad));
        return c === null ? [] : [{ ...l, cantidad: c }];
      }),
    );
  const escribir = (id: number, cantidad: string) =>
    setLineas((act) => act.map((l) => (l.productoId === id ? { ...l, cantidad } : l)));

  return { lineas, agregar, mover, escribir };
}
