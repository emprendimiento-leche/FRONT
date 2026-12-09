import { configuracionUpdate } from '@leche/back/contract';
import { z } from 'zod';

/**
 * Formulario de Negocio: reutiliza las reglas del contrato. `dias_por_vencer` se escribe como
 * texto y se convierte a número con el esquema del contrato, antes de enviarlo.
 */
export const negocioFormSchema = z.object({
  nombre_negocio: configuracionUpdate.shape.nombre_negocio,
  telefono_negocio: configuracionUpdate.shape.telefono_negocio,
  direccion_negocio: configuracionUpdate.shape.direccion_negocio,
  dias_por_vencer: z
    .string()
    .trim()
    .min(1, 'Requerido')
    .transform((texto, ctx) => {
      // Se delega en el esquema del contrato (entero entre 1 y 30) para no copiar los límites.
      const r = configuracionUpdate.shape.dias_por_vencer.safeParse(texto);
      if (r.success) return r.data;
      for (const i of r.error.issues) ctx.addIssue({ code: 'custom', message: i.message });
      return z.NEVER;
    }),
});

export type NegocioEntrada = z.input<typeof negocioFormSchema>;
export type NegocioSalida = z.output<typeof negocioFormSchema>;
