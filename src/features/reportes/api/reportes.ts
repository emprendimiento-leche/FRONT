import type { Agrupacion } from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export type RangoQ = { desde: string; hasta: string };
export type RangoAgrupadoQ = RangoQ & { agrupar: Agrupacion };

const r = client.api.v1.reportes;

export const fetchResumen = (query: RangoQ) => unwrap(r.resumen.$get({ query }));
export const fetchVentas = (query: RangoAgrupadoQ) => unwrap(r.ventas.$get({ query }));
export const fetchProductosReporte = (query: RangoQ) => unwrap(r.productos.$get({ query }));
export const fetchSerieProductos = (query: RangoAgrupadoQ) =>
  unwrap(r.productos.serie.$get({ query }));
export const fetchCobros = (query: RangoAgrupadoQ) => unwrap(r.cobros.$get({ query }));
export const fetchPedidosReporte = (query: RangoQ) => unwrap(r.pedidos.$get({ query }));
export const fetchInventarioReporte = (query: RangoQ) => unwrap(r.inventario.$get({ query }));

export type Resumen = Awaited<ReturnType<typeof fetchResumen>>;
export type VentasReporte = Awaited<ReturnType<typeof fetchVentas>>;
export type ProductosReporte = Awaited<ReturnType<typeof fetchProductosReporte>>;
export type SerieProductos = Awaited<ReturnType<typeof fetchSerieProductos>>;
export type CobrosReporte = Awaited<ReturnType<typeof fetchCobros>>;
export type PedidosReporte = Awaited<ReturnType<typeof fetchPedidosReporte>>;
export type InventarioReporte = Awaited<ReturnType<typeof fetchInventarioReporte>>;
