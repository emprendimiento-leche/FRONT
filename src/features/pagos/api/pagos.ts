import type { PagoAnular, PagoCreate, VentaMostradorCreate } from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export const registrarPago = (pedidoId: number, json: PagoCreate) =>
  unwrap(client.api.v1.pedidos[':id'].pagos.$post({ param: { id: String(pedidoId) }, json }));

export const anularPago = (pagoId: number, json: PagoAnular) =>
  unwrap(client.api.v1.pagos[':id'].anular.$post({ param: { id: String(pagoId) }, json }));

export const crearVentaMostrador = (json: VentaMostradorCreate) =>
  unwrap(client.api.v1.pedidos.mostrador.$post({ json }));

export const fetchCobranzas = () => unwrap(client.api.v1.cobranzas.$get());

export type GrupoCobranza = Awaited<ReturnType<typeof fetchCobranzas>>[number];
