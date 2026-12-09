import {
  type ClavePlantilla,
  listaPedidos,
  PLANTILLAS_WHATSAPP_DEFAULT,
  renderPlantilla,
  urlWhatsApp,
} from '@leche/back/contract';
import { formatFechaNegocio } from '@/shared/lib/dates';
import { formatSoles } from '@/shared/lib/money';

/** Mapa `clave → valor` de `GET /configuracion`. */
export type ConfigNegocio = Record<string, string | undefined>;

/** Lo mínimo de un pedido (o de un grupo de pedidos de un cliente) para armar un aviso. */
export type PedidoWhatsApp = {
  /** Texto que reemplaza a `{pedido}` (el `#` ya viene en la plantilla). */
  numero: string | number;
  /** Texto que reemplaza a `{pedidos}` ("tu pedido #1" / "tus pedidos #1 y #2"); por defecto, "tu pedido #numero". */
  pedidos?: string;
  clienteNombre: string | null;
  clienteTelefono: string | null;
  resumen: string;
  total: number;
  saldo: number;
  fechaCompromiso: string | null;
  /** Token de seguimiento; sin él, `{enlace}` queda vacío. */
  token: string | null;
};

/** Texto configurado o, si está vacío, el predeterminado. */
export const plantillaEfectiva = (clave: ClavePlantilla, config: ConfigNegocio): string =>
  config[clave]?.trim() || PLANTILLAS_WHATSAPP_DEFAULT[clave];

/** El enlace de seguimiento es absoluto: el cliente lo abre desde WhatsApp, fuera de la app. */
export const enlaceSeguimiento = (token: string, origen = window.location.origin) =>
  `${origen}/seguimiento/${token}`;

export function armarMensaje(
  clave: ClavePlantilla,
  pedido: PedidoWhatsApp,
  config: ConfigNegocio,
): string {
  return renderPlantilla(plantillaEfectiva(clave, config), {
    cliente: pedido.clienteNombre,
    pedido: pedido.numero,
    pedidos: pedido.pedidos ?? listaPedidos([pedido.numero]),
    negocio: config.nombre_negocio,
    total: formatSoles(pedido.total),
    saldo: formatSoles(pedido.saldo),
    resumen: pedido.resumen,
    enlace: pedido.token ? enlaceSeguimiento(pedido.token) : '',
    fecha_compromiso: pedido.fechaCompromiso ? formatFechaNegocio(pedido.fechaCompromiso) : '',
  });
}

/** URL `wa.me` del aviso; `null` si el cliente no tiene un celular válido. */
export const urlAviso = (clave: ClavePlantilla, pedido: PedidoWhatsApp, config: ConfigNegocio) =>
  urlWhatsApp(pedido.clienteTelefono, armarMensaje(clave, pedido, config));
