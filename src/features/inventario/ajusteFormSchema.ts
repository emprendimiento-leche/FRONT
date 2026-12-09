import {
  type AjusteCreate,
  ajusteCreate,
  esFechaValida,
  formatCantidad,
  parseCantidad,
  type Unidad,
} from '@leche/back/contract';
import { z } from 'zod';
import { errorCantidad } from '@/features/compras/compraFormSchema';
import { esSolesValido, solesToCentimos } from '@/shared/lib/money';

export type AjusteFormValues = {
  productoId: string;
  direccion: 'sumar' | 'restar';
  modo: 'existente' | 'nuevo';
  loteId: string;
  cantidad: string;
  costo: string;
  fechaVencimiento: string;
  motivo: string;
};

export type ProductoAjuste = { id: number; unidad: Unidad; perecible: boolean };
export type LoteAjuste = { id: number; cantidadActual: number };

export const ajusteInicial = (productoId = ''): AjusteFormValues => ({
  productoId,
  direccion: 'sumar',
  modo: 'existente',
  loteId: '',
  cantidad: '',
  costo: '',
  fechaVencimiento: '',
  motivo: '',
});

/** ¿Este caso necesita elegir un lote existente? (restar siempre; sumar solo "a un lote existente"). */
export const usaLoteExistente = (v: Pick<AjusteFormValues, 'direccion' | 'modo'>) =>
  v.direccion === 'restar' || v.modo === 'existente';

export function crearAjusteFormSchema(
  productos: ProductoAjuste[],
  lotes: LoteAjuste[],
  hoy: string,
) {
  return z
    .object({
      productoId: z.string().min(1, 'Selecciona un producto'),
      direccion: z.enum(['sumar', 'restar']),
      modo: z.enum(['existente', 'nuevo']),
      loteId: z.string(),
      cantidad: z.string(),
      costo: z.string(),
      fechaVencimiento: z.string(),
      motivo: ajusteCreate.shape.motivo,
    })
    .superRefine((v, ctx) => {
      const error = (campo: keyof AjusteFormValues, message: string) =>
        ctx.addIssue({ code: 'custom', path: [campo], message });
      const producto = productos.find((p) => String(p.id) === v.productoId);
      if (!producto) return;
      const msg = errorCantidad(v.cantidad, producto.unidad);
      if (msg) error('cantidad', msg);
      const lote = lotes.find((l) => String(l.id) === v.loteId);
      if (usaLoteExistente(v)) {
        if (!lote) error('loteId', 'Selecciona un lote');
        else if (
          v.direccion === 'restar' &&
          !msg &&
          (parseCantidad(v.cantidad, producto.unidad) ?? 0) > lote.cantidadActual
        ) {
          error(
            'cantidad',
            `No puede superar lo disponible (${formatCantidad(lote.cantidadActual, producto.unidad)})`,
          );
        }
        return;
      }
      if (!esSolesValido(v.costo)) error('costo', 'Ingresa un monto en soles válido');
      if (v.fechaVencimiento === '') {
        if (producto.perecible) error('fechaVencimiento', 'El vencimiento es obligatorio');
      } else if (!esFechaValida(v.fechaVencimiento)) {
        error('fechaVencimiento', 'Fecha inválida');
      } else if (v.fechaVencimiento < hoy) {
        error('fechaVencimiento', 'No puede estar vencido');
      }
    });
}

/** Valores validados -> cuerpo de la API (restar = cantidad negativa). */
export function aAjustePayload(v: AjusteFormValues, unidad: Unidad): AjusteCreate {
  const cantidad = parseCantidad(v.cantidad, unidad) ?? 0;
  const base = { productoId: Number(v.productoId), motivo: v.motivo };
  if (v.direccion === 'restar') {
    return { ...base, cantidad: -cantidad, loteId: Number(v.loteId) };
  }
  if (v.modo === 'existente') return { ...base, cantidad, loteId: Number(v.loteId) };
  return {
    ...base,
    cantidad,
    costoUnitario: solesToCentimos(v.costo),
    ...(v.fechaVencimiento ? { fechaVencimiento: v.fechaVencimiento } : {}),
  };
}
