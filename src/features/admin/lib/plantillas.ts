import type { ClavePlantilla, Placeholder } from '@leche/back/contract';

/** Nombres en lenguaje simple de cada mensaje de WhatsApp. */
export const PLANTILLA_TITULO: Record<ClavePlantilla, string> = {
  wa_confirmado: 'Pedido confirmado',
  wa_preparado: 'Pedido preparado',
  wa_enviado: 'Pedido en camino',
  wa_listo_retiro: 'Listo para recoger',
  wa_entregado: 'Entregado',
  wa_retirado: 'Recogido',
  wa_cobro: 'Recordatorio de pago',
};

export const PLACEHOLDER_LABEL: Record<Placeholder, string> = {
  cliente: 'Nombre del cliente',
  pedido: 'Número de pedido',
  pedidos: 'Pedidos (tu pedido #1 / tus pedidos #1 y #2)',
  negocio: 'Nombre del negocio',
  total: 'Total',
  saldo: 'Saldo pendiente',
  resumen: 'Productos',
  enlace: 'Enlace de seguimiento',
  fecha_compromiso: 'Fecha de entrega',
};

/** Datos de ejemplo para la vista previa. */
export const VALORES_EJEMPLO = {
  cliente: 'María Pérez',
  pedido: 123,
  pedidos: 'tu pedido #123',
  total: 'S/ 56.00',
  saldo: 'S/ 20.00',
  resumen: '2 L Leche fresca · 1 u Queso',
  enlace: 'https://tu-sitio.pe/seguimiento/abc123',
  fecha_compromiso: '15/12/2026',
} as const;
