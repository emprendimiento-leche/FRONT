import type { EstadoPedido } from '@leche/back/contract';

/** Pasos que ve el cliente, según el tipo de entrega. */
const FLUJO: Record<'despacho' | 'retiro', EstadoPedido[]> = {
  despacho: ['pendiente', 'confirmado', 'preparado', 'enviado', 'entregado'],
  retiro: ['pendiente', 'confirmado', 'preparado', 'listo_retiro', 'retirado'],
};

/** Textos para el cliente (distintos a los internos: "Recibido", "En camino"). */
export const PASO_LABEL: Record<EstadoPedido, string> = {
  pendiente: 'Recibido',
  confirmado: 'Confirmado',
  preparado: 'Preparado',
  enviado: 'En camino',
  entregado: 'Entregado',
  listo_retiro: 'Listo para recoger',
  retirado: 'Recogido',
  cancelado: 'Cancelado',
};

export const pasosDe = (tipo: string): EstadoPedido[] =>
  tipo === 'retiro' ? FLUJO.retiro : FLUJO.despacho;
