import { useQuery } from '@tanstack/react-query';
import { qk } from '@/shared/api/keys';
import {
  fetchCobros,
  fetchInventarioReporte,
  fetchPedidosReporte,
  fetchProductosReporte,
  fetchResumen,
  fetchSerieProductos,
  fetchVentas,
  type RangoAgrupadoQ,
  type RangoQ,
} from '../api/reportes';

const STALE = 30_000;

export const useResumen = (q: RangoQ, enabled = true) =>
  useQuery({
    queryKey: qk.reportes('resumen', q),
    queryFn: () => fetchResumen(q),
    staleTime: STALE,
    enabled,
  });
export const useVentasReporte = (q: RangoAgrupadoQ) =>
  useQuery({ queryKey: qk.reportes('ventas', q), queryFn: () => fetchVentas(q), staleTime: STALE });
export const useProductosReporte = (q: RangoQ) =>
  useQuery({
    queryKey: qk.reportes('productos', q),
    queryFn: () => fetchProductosReporte(q),
    staleTime: STALE,
  });
export const useCobros = (q: RangoAgrupadoQ, enabled = true) =>
  useQuery({
    queryKey: qk.reportes('cobros', q),
    queryFn: () => fetchCobros(q),
    staleTime: STALE,
    enabled,
  });
export const usePedidosReporte = (q: RangoQ) =>
  useQuery({
    queryKey: qk.reportes('pedidos', q),
    queryFn: () => fetchPedidosReporte(q),
    staleTime: STALE,
  });
export const useInventarioReporte = (q: RangoQ) =>
  useQuery({
    queryKey: qk.reportes('inventario', q),
    queryFn: () => fetchInventarioReporte(q),
    staleTime: STALE,
  });
export const useSerieProductos = (q: RangoAgrupadoQ) =>
  useQuery({
    queryKey: qk.reportes('productos-serie', q),
    queryFn: () => fetchSerieProductos(q),
    staleTime: STALE,
  });
