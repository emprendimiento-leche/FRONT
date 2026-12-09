import { formatCantidad } from '@leche/back/contract';
import type { PedidoDetalle, PedidoTarjeta } from '@/features/pedidos/api/pedidos';
import type { PedidoWhatsApp } from './mensaje';

export const whatsappDeTarjeta = (p: PedidoTarjeta): PedidoWhatsApp => ({
  numero: p.id,
  clienteNombre: p.clienteNombre,
  clienteTelefono: p.clienteTelefono,
  resumen: p.resumen,
  total: p.total,
  saldo: p.saldo,
  fechaCompromiso: p.fechaCompromiso,
  token: p.token,
});

export const whatsappDeDetalle = (p: PedidoDetalle): PedidoWhatsApp => ({
  numero: p.id,
  clienteNombre: p.clienteNombre,
  clienteTelefono: p.clienteTelefono,
  resumen: p.items
    .map((i) => `${formatCantidad(i.cantidad, i.unidad)} ${i.nombreProducto}`)
    .join(' · '),
  total: p.total,
  saldo: p.saldo,
  fechaCompromiso: p.fechaCompromiso,
  token: p.tokenSeguimiento,
});
