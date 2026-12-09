import { useState } from 'react';
import { useCliente } from '@/features/clientes/hooks/useClientes';
import { centimosDe } from '@/features/pagos/lineaPago';
import { OTRA_DIRECCION } from '@/features/pedidos/pedidoFormSchema';
import type { DireccionEntrega } from '../nuevaVenta';

/** Dirección y costo de envío del delivery; solo consulta al cliente cuando el modo está activo. */
export function useEntregaDelivery(clienteId: number | null, activo: boolean) {
  const [elegida, setElegida] = useState('');
  const [texto, setTexto] = useState('');
  const [guardar, setGuardar] = useState(false);
  const [envio, setEnvio] = useState('');
  const cliente = useCliente(activo ? clienteId : null);
  const direcciones = cliente.data?.direcciones ?? [];

  // Sin elección explícita se propone la dirección principal; si no hay, "otra".
  const seleccion =
    elegida ||
    (cliente.data
      ? String((direcciones.find((d) => d.principal) ?? direcciones[0])?.id ?? OTRA_DIRECCION)
      : '');
  const direccion: DireccionEntrega | null =
    seleccion === ''
      ? null
      : seleccion === OTRA_DIRECCION
        ? { tipo: 'otra', texto, guardar }
        : { tipo: 'guardada', id: Number(seleccion) };

  return {
    direcciones,
    seleccion,
    direccion,
    elegir: setElegida,
    texto,
    setTexto,
    guardar,
    setGuardar,
    envio,
    setEnvio,
    envioCentimos: activo ? (centimosDe(envio) ?? 0) : 0,
    envioInvalido: activo && envio.trim() !== '' && centimosDe(envio) === null,
  };
}

export type EntregaDelivery = ReturnType<typeof useEntregaDelivery>;
