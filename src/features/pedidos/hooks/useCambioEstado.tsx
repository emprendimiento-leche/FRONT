import {
  ESTADO_LABEL,
  type EstadoPedido,
  plantillaPara,
  requiereNota,
  siguientesEstadosPara,
  type TipoEntrega,
  telefonoWhatsApp,
} from '@leche/back/contract';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { fetchConfig } from '@/features/auth/api/auth';
import { useMe } from '@/features/auth/hooks/useMe';
import { PagoDialog } from '@/features/pagos/components/PagoDialog';
import { type PedidoWhatsApp, urlAviso } from '@/features/whatsapp/lib/mensaje';
import { ApiError } from '@/shared/api/client';
import { qk } from '@/shared/api/keys';
import { formatSoles } from '@/shared/lib/money';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { Textarea } from '@/shared/ui/textarea';
import { cambiarEstadoPedido, type PedidoTarjeta } from '../api/pedidos';
import { type DetalleStock, FaltaStockDialog } from '../components/FaltaStockDialog';

export type PedidoRef = {
  id: number;
  tipo: TipoEntrega;
  estado: EstadoPedido;
  total?: number;
  /** Si es > 0, cancelar exige devolver antes. */
  totalPagado?: number;
  /** Datos para ofrecer "Avisar por WhatsApp" tras el cambio. */
  whatsapp?: PedidoWhatsApp;
};
type Peticion = { pedido: PedidoRef; hacia: EstadoPedido };

/** Qué confirmación pide un cambio de estado (si pide alguna). */
export function confirmacionDe(
  desde: EstadoPedido,
  hacia: EstadoPedido,
): 'nota' | 'cancelar' | 'stock' | null {
  if (requiereNota(desde, hacia)) return 'nota';
  if (hacia === 'cancelado') return 'cancelar';
  if (hacia === 'entregado' || hacia === 'retirado') return 'stock';
  return null;
}

/**
 * Cambio de estado con confirmaciones, actualización optimista del tablero y rollback.
 * `dialogos` debe renderizarse una vez en la pantalla que lo use.
 */
export function useCambioEstado() {
  const qc = useQueryClient();
  const { data: me } = useMe();
  const [pendiente, setPendiente] = useState<Peticion | null>(null);
  const [nota, setNota] = useState('');
  const [errorNota, setErrorNota] = useState(false);
  const [faltaStock, setFaltaStock] = useState<DetalleStock[] | null>(null);
  const [mensaje, setMensaje] = useState('');
  // Pedido con pagos: hay que devolver antes de cancelar.
  const [conPagos, setConPagos] = useState<PedidoRef | null>(null);
  const [devolviendo, setDevolviendo] = useState<PedidoRef | null>(null);

  const mutacion = useMutation({
    mutationFn: (v: Peticion & { nota?: string }) =>
      cambiarEstadoPedido(v.pedido.id, { estado: v.hacia, ...(v.nota ? { nota: v.nota } : {}) }),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: qk.tablero });
      const previo = qc.getQueryData<PedidoTarjeta[]>(qk.tablero);
      if (previo) {
        qc.setQueryData<PedidoTarjeta[]>(
          qk.tablero,
          previo.map((p) =>
            p.id === v.pedido.id
              ? {
                  ...p,
                  estado: v.hacia,
                  siguientes: me ? siguientesEstadosPara(me.rol, p.tipo, v.hacia) : [],
                }
              : p,
          ),
        );
      }
      return { previo };
    },
    onError: (err, v, ctx) => {
      if (ctx?.previo) qc.setQueryData(qk.tablero, ctx.previo);
      if (err instanceof ApiError && err.code === 'STOCK_INSUFICIENTE') {
        setFaltaStock(Array.isArray(err.details) ? (err.details as DetalleStock[]) : []);
      }
      if (err instanceof ApiError && err.code === 'PEDIDO_CON_PAGOS') setConPagos(v.pedido);
    },
    onSuccess: async (_d, v) => {
      const texto = `Pedido #${v.pedido.id} pasó a ${ESTADO_LABEL[v.hacia]}`;
      setMensaje(texto);
      const clave = plantillaPara(v.hacia);
      const wa = v.pedido.whatsapp;
      if (!clave || !wa || !telefonoWhatsApp(wa.clienteTelefono)) {
        toast.success(texto);
        return;
      }
      const config = await qc
        .ensureQueryData({ queryKey: qk.config, queryFn: fetchConfig, staleTime: 5 * 60_000 })
        .catch(() => ({}));
      const url = urlAviso(clave, wa, config);
      toast.success(texto, {
        duration: 10_000,
        ...(url
          ? {
              action: {
                label: 'Avisar por WhatsApp',
                onClick: () => window.open(url, '_blank', 'noopener'),
              },
            }
          : {}),
      });
    },
    onSettled: async (_d, _e, v) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: qk.pedidos }),
        ...(v.hacia === 'entregado' || v.hacia === 'retirado'
          ? [qc.invalidateQueries({ queryKey: qk.inventario })]
          : []),
      ]);
    },
  });

  const solicitar = (pedido: PedidoRef, hacia: EstadoPedido) => {
    if (hacia === 'cancelado' && (pedido.totalPagado ?? 0) > 0) {
      setConPagos(pedido);
      return;
    }
    if (confirmacionDe(pedido.estado, hacia) === null) {
      mutacion.mutate({ pedido, hacia });
      return;
    }
    setNota('');
    setErrorNota(false);
    setPendiente({ pedido, hacia });
  };

  const tipo = pendiente ? confirmacionDe(pendiente.pedido.estado, pendiente.hacia) : null;
  const confirmar = () => {
    if (!pendiente) return;
    if (tipo === 'nota' && nota.trim() === '') {
      setErrorNota(true);
      setTimeout(() => document.getElementById('nota-estado')?.focus(), 0);
      return;
    }
    mutacion.mutate({ ...pendiente, ...(nota.trim() ? { nota: nota.trim() } : {}) });
    setPendiente(null);
  };

  const titulo = pendiente
    ? tipo === 'cancelar'
      ? `¿Cancelar el pedido #${pendiente.pedido.id}?`
      : tipo === 'nota'
        ? `Devolver el pedido #${pendiente.pedido.id} a Preparado`
        : `¿Marcar el pedido #${pendiente.pedido.id} como ${ESTADO_LABEL[pendiente.hacia].toLowerCase()}?`
    : '';

  const dialogos = (
    <>
      <Dialog open={conPagos !== null} onOpenChange={(o) => !o && setConPagos(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>No se puede cancelar todavía</DialogTitle>
            <DialogDescription>
              {conPagos?.totalPagado
                ? `Primero registra la devolución de ${formatSoles(conPagos.totalPagado)}.`
                : 'Primero registra la devolución de los pagos de este pedido.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConPagos(null)}>
              Volver
            </Button>
            {conPagos?.totalPagado ? (
              <Button
                onClick={() => {
                  setDevolviendo(conPagos);
                  setConPagos(null);
                }}
              >
                Registrar devolución
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {devolviendo && (
        <PagoDialog
          open
          onOpenChange={(o) => !o && setDevolviendo(null)}
          tipo="devolucion"
          pedido={{
            id: devolviendo.id,
            total: devolviendo.total ?? 0,
            totalPagado: devolviendo.totalPagado ?? 0,
          }}
        />
      )}
      <Dialog open={pendiente !== null} onOpenChange={(o) => !o && setPendiente(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{titulo}</DialogTitle>
            <DialogDescription>
              {tipo === 'stock' && 'Se descontará el stock de los lotes que vencen primero.'}
              {tipo === 'cancelar' &&
                'Los productos quedarán libres para otros pedidos. No se puede deshacer.'}
              {tipo === 'nota' && 'Indica por qué no se entregó. La nota es obligatoria.'}
            </DialogDescription>
          </DialogHeader>
          {(tipo === 'nota' || tipo === 'cancelar') && (
            <div className="space-y-1.5">
              <label htmlFor="nota-estado" className="text-sm font-medium">
                {tipo === 'nota' ? 'Motivo' : 'Nota (opcional)'}
              </label>
              <Textarea
                id="nota-estado"
                rows={3}
                maxLength={300}
                value={nota}
                aria-invalid={errorNota}
                onChange={(e) => {
                  setNota(e.target.value);
                  setErrorNota(false);
                }}
              />
              {errorNota && (
                <p role="alert" className="text-sm text-destructive">
                  Escribe el motivo para continuar
                </p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendiente(null)}>
              Volver
            </Button>
            <Button variant={tipo === 'cancelar' ? 'destructive' : 'default'} onClick={confirmar}>
              {tipo === 'cancelar' ? 'Cancelar pedido' : 'Confirmar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FaltaStockDialog detalles={faltaStock} onClose={() => setFaltaStock(null)} />
    </>
  );

  return { solicitar, dialogos, mensaje, enCurso: mutacion.isPending };
}
