import { CLAVES_PLANTILLA, type ClavePlantilla, ROLES, type Rol } from '@leche/back/contract';
import { PLANTILLA_TITULO } from './plantillas';

type Datos = { antes?: Record<string, unknown>; despues?: Record<string, unknown> } | null;

export type FilaAuditoriaBase = {
  entidad: string;
  entidadId: string | null;
  accion: string;
  datos: unknown;
};

const ROL_TEXTO: Record<Rol, string> = {
  admin: 'Administrador',
  ventas: 'Ventas',
  bodega: 'Bodega',
};
const esRol = (v: unknown): v is Rol => (ROLES as readonly unknown[]).includes(v);

const CAMPO_CONFIG: Record<string, string> = {
  nombre_negocio: 'el nombre del negocio',
  telefono_negocio: 'el teléfono del negocio',
  direccion_negocio: 'la dirección del negocio',
  dias_por_vencer: 'los días de aviso de vencimiento',
};

const texto = (v: unknown, rol = false): string => {
  if (v === null || v === undefined || v === '') return '(vacío)';
  if (rol && esRol(v)) return ROL_TEXTO[v];
  return String(v);
};

/**
 * Frases en lenguaje simple (una por cambio) a partir de una fila de auditoría.
 * `nombreDe` resuelve el id de un usuario a su nombre actual.
 */
export function describirAuditoria(
  fila: FilaAuditoriaBase,
  nombreDe: (id: string) => string | undefined,
): string[] {
  const datos = fila.datos as Datos;
  const antes = datos?.antes ?? {};
  const despues = datos?.despues ?? {};

  if (fila.entidad === 'configuracion') {
    const frases = Object.keys(despues).map((k) => {
      if ((CLAVES_PLANTILLA as readonly string[]).includes(k)) {
        return `Cambió el mensaje de WhatsApp «${PLANTILLA_TITULO[k as ClavePlantilla]}»`;
      }
      const campo = CAMPO_CONFIG[k] ?? k;
      return `Cambió ${campo}: ${texto(antes[k])} → ${texto(despues[k])}`;
    });
    return frases.length > 0 ? frases : ['Guardó la configuración'];
  }

  if (fila.entidad === 'usuario') {
    if (fila.accion === 'crear') {
      const rol = texto(despues.rol, true);
      return [`Creó al usuario ${texto(despues.nombre)} (${rol})`];
    }
    const nombre = nombreDe(fila.entidadId ?? '') ?? `el usuario #${fila.entidadId}`;
    const frases: string[] = [];
    if ('activo' in despues) {
      frases.push(despues.activo ? `Activó a ${nombre}` : `Desactivó a ${nombre}`);
    }
    if ('rol' in despues) {
      frases.push(
        `Cambió el rol de ${nombre}: ${texto(antes.rol, true)} → ${texto(despues.rol, true)}`,
      );
    }
    if ('nombre' in despues) {
      frases.push(`Cambió el nombre de ${texto(antes.nombre)} a ${texto(despues.nombre)}`);
    }
    return frases.length > 0 ? frases : [`Actualizó a ${nombre}`];
  }

  return [`${fila.accion} en ${fila.entidad}`];
}
