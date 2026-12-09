import {
  type CompraCreate,
  esFechaValida,
  importe,
  parseCantidad,
  UNIDAD_INFO,
  type Unidad,
} from '@leche/back/contract';
import { z } from 'zod';
import { esSolesValido, solesToCentimos } from '@/shared/lib/money';

export type ProductoCompra = { id: number; unidad: Unidad; perecible: boolean };

export type ItemFormValues = {
  productoId: string;
  cantidad: string;
  costo: string;
  fechaVencimiento: string;
  codigoLote: string;
};

export type CompraFormValues = {
  proveedorId: string;
  fecha: string;
  numeroDocumento: string;
  notas: string;
  items: ItemFormValues[];
};

export const itemVacio = (): ItemFormValues => ({
  productoId: '',
  cantidad: '',
  costo: '',
  fechaVencimiento: '',
  codigoLote: '',
});

export const MSG_CANTIDAD_ENTERA = 'Este producto solo admite cantidades enteras';
const MSG_CANTIDAD = 'Ingresa una cantidad mayor a 0, con máximo 3 decimales';

/** Mensaje de error de una cantidad en texto, o `null` si es válida. */
export function errorCantidad(texto: string, unidad: Unidad): string | null {
  if (parseCantidad(texto, unidad) !== null) return null;
  const t = texto.trim().replace(',', '.');
  if (!UNIDAD_INFO[unidad].permiteFraccion && /^\d+\.\d+$/.test(t)) return MSG_CANTIDAD_ENTERA;
  return UNIDAD_INFO[unidad].permiteFraccion
    ? MSG_CANTIDAD
    : 'Ingresa una cantidad entera mayor a 0';
}

/** Subtotal en céntimos si cantidad y costo son válidos; `null` si falta algo. */
export function subtotalItem(item: ItemFormValues, productos: ProductoCompra[]): number | null {
  const producto = productos.find((p) => String(p.id) === item.productoId);
  if (!producto || !esSolesValido(item.costo)) return null;
  const cantidad = parseCantidad(item.cantidad, producto.unidad);
  return cantidad === null ? null : importe(solesToCentimos(item.costo), cantidad);
}

export function crearCompraFormSchema(productos: ProductoCompra[], hoy: string) {
  const item = z.object({
    productoId: z.string(),
    cantidad: z.string(),
    costo: z.string(),
    fechaVencimiento: z.string(),
    codigoLote: z.string().max(50, 'Máximo 50 caracteres'),
  });
  return z
    .object({
      proveedorId: z.string().min(1, 'Selecciona un proveedor'),
      fecha: z
        .string()
        .refine(esFechaValida, 'Fecha inválida')
        .refine((f) => f <= hoy, 'La fecha no puede ser futura'),
      numeroDocumento: z.string().max(50, 'Máximo 50 caracteres'),
      notas: z.string().max(1000, 'Máximo 1000 caracteres'),
      items: z.array(item).min(1, 'Agrega al menos un producto').max(50, 'Máximo 50 productos'),
    })
    .superRefine((v, ctx) => {
      const error = (i: number, campo: keyof ItemFormValues, message: string) =>
        ctx.addIssue({ code: 'custom', path: ['items', i, campo], message });
      v.items.forEach((it, i) => {
        const producto = productos.find((p) => String(p.id) === it.productoId);
        if (!producto) {
          error(i, 'productoId', 'Selecciona un producto');
          return;
        }
        const msgCantidad = errorCantidad(it.cantidad, producto.unidad);
        if (msgCantidad) error(i, 'cantidad', msgCantidad);
        if (!esSolesValido(it.costo)) {
          error(i, 'costo', 'Ingresa un monto en soles válido, con máximo 2 decimales');
        }
        const venc = it.fechaVencimiento;
        if (venc === '') {
          if (producto.perecible) error(i, 'fechaVencimiento', 'El vencimiento es obligatorio');
        } else if (!esFechaValida(venc)) {
          error(i, 'fechaVencimiento', 'Fecha inválida');
        } else if (esFechaValida(v.fecha) && venc < v.fecha) {
          error(i, 'fechaVencimiento', 'No puede ser anterior a la fecha de compra');
        }
      });
    });
}

/** Valores ya validados -> cuerpo de la API (céntimos y milésimas). */
export function aPayload(v: CompraFormValues, productos: ProductoCompra[]): CompraCreate {
  return {
    proveedorId: Number(v.proveedorId),
    fecha: v.fecha,
    numeroDocumento: v.numeroDocumento,
    notas: v.notas,
    items: v.items.map((it) => {
      const unidad = productos.find((p) => String(p.id) === it.productoId)?.unidad ?? 'unidad';
      return {
        productoId: Number(it.productoId),
        cantidad: parseCantidad(it.cantidad, unidad) ?? 0,
        costoUnitario: solesToCentimos(it.costo),
        ...(it.codigoLote.trim() ? { codigoLote: it.codigoLote.trim() } : {}),
        ...(it.fechaVencimiento ? { fechaVencimiento: it.fechaVencimiento } : {}),
      };
    }),
  };
}
