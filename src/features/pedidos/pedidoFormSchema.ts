import {
  esFechaValida,
  importe,
  type PedidoCreate,
  parseCantidad,
  type TipoEntrega,
  type Unidad,
} from '@leche/back/contract';
import { z } from 'zod';
import { errorCantidad } from '@/features/compras/compraFormSchema';
import { esSolesValido, solesToCentimos } from '@/shared/lib/money';

export type ProductoPedido = { id: number; unidad: Unidad; precioVenta: number };

export type ClienteSeleccionado = {
  id: number;
  nombre: string;
  telefono: string | null;
  distrito: string | null;
};

export type ItemPedidoValues = { productoId: string; cantidad: string };

export const OTRA_DIRECCION = 'otra';

export type PedidoFormValues = {
  tipoEntrega: 'despacho' | 'retiro';
  cliente: ClienteSeleccionado | null;
  /** '' (sin elegir), id de dirección o `OTRA_DIRECCION`. */
  direccionSel: string;
  direccionTexto: string;
  guardarDireccion: boolean;
  costoEnvio: string;
  fechaCompromiso: string;
  items: ItemPedidoValues[];
  descuento: string;
  notas: string;
};

export const itemPedidoVacio = (): ItemPedidoValues => ({ productoId: '', cantidad: '' });

const centimosOCero = (t: string) => (esSolesValido(t) ? solesToCentimos(t) : 0);

/** Importe de una línea en céntimos; `null` si falta producto o cantidad válida. */
export function subtotalLinea(item: ItemPedidoValues, productos: ProductoPedido[]): number | null {
  const p = productos.find((x) => String(x.id) === item.productoId);
  if (!p) return null;
  const cantidad = parseCantidad(item.cantidad, p.unidad);
  return cantidad === null ? null : importe(p.precioVenta, cantidad);
}

export type Totales = { subtotal: number; descuento: number; envio: number; total: number };

/** Subtotal, descuento general, envío (solo despacho) y total, todo en céntimos. */
export function calcularTotales(v: PedidoFormValues, productos: ProductoPedido[]): Totales {
  const subtotal = v.items.reduce((t, it) => t + (subtotalLinea(it, productos) ?? 0), 0);
  const descuento = centimosOCero(v.descuento);
  const envio = v.tipoEntrega === 'despacho' ? centimosOCero(v.costoEnvio) : 0;
  return { subtotal, descuento, envio, total: Math.max(0, subtotal - descuento) + envio };
}

export function crearPedidoFormSchema(productos: ProductoPedido[], hoy: string) {
  return z
    .object({
      tipoEntrega: z.enum(['despacho', 'retiro']),
      cliente: z
        .custom<ClienteSeleccionado | null>()
        .refine((c) => c !== null && c !== undefined, 'Selecciona un cliente'),
      direccionSel: z.string(),
      direccionTexto: z.string().max(400, 'Máximo 400 caracteres'),
      guardarDireccion: z.boolean(),
      costoEnvio: z.string(),
      fechaCompromiso: z.string(),
      items: z
        .array(z.object({ productoId: z.string(), cantidad: z.string() }))
        .min(1, 'Agrega al menos un producto')
        .max(30, 'Máximo 30 productos'),
      descuento: z.string(),
      notas: z.string().max(1000, 'Máximo 1000 caracteres'),
    })
    .superRefine((v, ctx) => {
      const error = (path: (string | number)[], message: string) =>
        ctx.addIssue({ code: 'custom', path, message });
      if (v.tipoEntrega === 'despacho') {
        if (v.direccionSel === '') error(['direccionSel'], 'Elige o escribe una dirección');
        else if (v.direccionSel === OTRA_DIRECCION && v.direccionTexto.trim() === '') {
          error(['direccionTexto'], 'Escribe la dirección de entrega');
        }
        if (v.costoEnvio.trim() !== '' && !esSolesValido(v.costoEnvio)) {
          error(['costoEnvio'], 'Ingresa un monto en soles válido, con máximo 2 decimales');
        }
      }
      if (v.fechaCompromiso !== '') {
        if (!esFechaValida(v.fechaCompromiso)) error(['fechaCompromiso'], 'Fecha inválida');
        else if (v.fechaCompromiso < hoy) error(['fechaCompromiso'], 'No puede ser anterior a hoy');
      }
      if (v.descuento.trim() !== '' && !esSolesValido(v.descuento)) {
        error(['descuento'], 'Ingresa un monto en soles válido, con máximo 2 decimales');
      }
      const vistos = new Set<string>();
      v.items.forEach((it, i) => {
        const p = productos.find((x) => String(x.id) === it.productoId);
        if (!p) {
          error(['items', i, 'productoId'], 'Selecciona un producto');
          return;
        }
        if (vistos.has(it.productoId)) {
          error(['items', i, 'productoId'], 'Este producto ya está en el pedido');
        }
        vistos.add(it.productoId);
        const msg = errorCantidad(it.cantidad, p.unidad);
        if (msg) error(['items', i, 'cantidad'], msg);
      });
      if (productos.length > 0 && v.items.every((it) => subtotalLinea(it, productos) !== null)) {
        const t = calcularTotales(v as PedidoFormValues, productos);
        if (t.descuento > t.subtotal) error(['descuento'], 'El descuento supera el subtotal');
      }
    });
}

/** Valores ya validados -> cuerpo de la API (céntimos y milésimas). */
export function aPayload(v: PedidoFormValues, productos: ProductoPedido[]): PedidoCreate {
  const tipo: TipoEntrega = v.tipoEntrega;
  const descuento = centimosOCero(v.descuento);
  const base: PedidoCreate = {
    tipoEntrega: v.tipoEntrega,
    clienteId: v.cliente?.id ?? 0,
    items: v.items.map((it) => {
      const unidad = productos.find((p) => String(p.id) === it.productoId)?.unidad ?? 'unidad';
      return {
        productoId: Number(it.productoId),
        cantidad: parseCantidad(it.cantidad, unidad) ?? 0,
      };
    }),
    ...(v.fechaCompromiso ? { fechaCompromiso: v.fechaCompromiso } : {}),
    ...(descuento > 0 ? { descuento } : {}),
    ...(v.notas.trim() ? { notas: v.notas.trim() } : {}),
  };
  if (tipo !== 'despacho') return base;
  const envio = centimosOCero(v.costoEnvio);
  return {
    ...base,
    ...(envio > 0 ? { costoEnvio: envio } : {}),
    ...(v.direccionSel === OTRA_DIRECCION
      ? { direccionTexto: v.direccionTexto.trim(), guardarDireccion: v.guardarDireccion }
      : { direccionId: Number(v.direccionSel) }),
  };
}
