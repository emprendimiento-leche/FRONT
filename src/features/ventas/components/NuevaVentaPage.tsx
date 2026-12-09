import { hoyLima, parseCantidad } from '@leche/back/contract';
import { useNavigate } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { SoloRol } from '@/features/auth/components/SoloRol';
import type { ClienteOpcion } from '@/features/clientes/components/ClienteCombobox';
import { useStock } from '@/features/inventario/hooks/useInventario';
import { useRegistrarAdelanto, useVentaMostrador } from '@/features/pagos/hooks/usePagos';
import { aPagoInput, centimosDe, lineaPagoVacia } from '@/features/pagos/lineaPago';
import {
  type DetalleStock,
  FaltaStockDialog,
} from '@/features/pedidos/components/FaltaStockDialog';
import { useCrearPedido } from '@/features/pedidos/hooks/usePedidos';
import { subtotalLinea } from '@/features/pedidos/pedidoFormSchema';
import { useProductosActivos } from '@/features/productos/hooks/useProductos';
import { ApiError } from '@/shared/api/client';
import { BarraFija } from '@/shared/components/BarraFija';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { formatSoles } from '@/shared/lib/money';
import { useEntregaDelivery } from '../hooks/useEntregaDelivery';
import { useLineasVenta } from '../hooks/useLineasVenta';
import {
  armarSolicitud,
  avisoAdelanto,
  entregaInicialDe,
  evaluarAdelanto,
  evaluarCobro,
  faltaParaModo,
  modoDe,
  montosMostrados,
  type PagoEditable,
  TEXTO_CONFIRMAR,
} from '../nuevaVenta';
import { BloqueAdelanto } from './BloqueAdelanto';
import { BloqueCliente } from './BloqueCliente';
import { BloqueCobro } from './BloqueCobro';
import { DatosVenta } from './DatosVenta';
import { ModoEntregaSelector } from './ModoEntregaSelector';
import { type Exito, PantallaExito } from './PantallaExito';
import { type Producto, ProductosYLineas } from './ProductosVenta';

/** Una sola pantalla para vender: mostrador, retiro posterior o delivery. */
export function NuevaVentaPage({ entrega }: { entrega?: string }) {
  return (
    <>
      <PageHeader
        titulo="Nueva venta"
        descripcion="Elige cómo se entrega y agrega los productos."
      />
      <SoloRol
        roles={['admin', 'ventas']}
        fallback={<EstadoVacio titulo="No tienes permiso para registrar ventas" />}
      >
        <Venta entregaInicial={entrega} />
      </SoloRol>
    </>
  );
}

function Venta({ entregaInicial }: { entregaInicial: string | undefined }) {
  // Cambiar la clave reinicia por completo la venta ("Nueva venta").
  const [venta, setVenta] = useState(0);
  const productos = useProductosActivos();
  if (productos.isPending) return <ListaSkeleton />;
  if (productos.isError) {
    return <EstadoError error={productos.error} onRetry={() => void productos.refetch()} />;
  }
  return (
    <Caja
      key={venta}
      entregaInicial={entregaInicial}
      productos={productos.data as Producto[]}
      onNueva={() => setVenta((v) => v + 1)}
    />
  );
}

function Caja({
  productos,
  entregaInicial,
  onNueva,
}: {
  productos: Producto[];
  entregaInicial: string | undefined;
  onNueva: () => void;
}) {
  const navigate = useNavigate();
  const stock = useStock();
  const registrarMostrador = useVentaMostrador();
  const crearPedido = useCrearPedido();
  const registrarAdelanto = useRegistrarAdelanto();
  const hoy = hoyLima();
  const [inicial] = useState(() => entregaInicialDe(entregaInicial));
  const [tipoEntrega, setTipoEntrega] = useState(inicial.entrega);
  const [seLoLlevaAhora, setSeLoLlevaAhora] = useState(inicial.seLoLlevaAhora);
  const modo = modoDe(tipoEntrega, seLoLlevaAhora);
  const [fechaCompromiso, setFechaCompromiso] = useState('');
  const [notas, setNotas] = useState('');
  const { lineas, agregar, mover, escribir } = useLineasVenta();
  const [cliente, setCliente] = useState<ClienteOpcion | null>(null);
  const [descuento, setDescuento] = useState('');
  const [fiado, setFiado] = useState(false);
  const [pagos, setPagos] = useState<PagoEditable[]>([{ values: lineaPagoVacia(), manual: false }]);
  const [adelantoAbierto, setAdelantoAbierto] = useState(false);
  const [adelantoValues, setAdelantoValues] = useState(lineaPagoVacia());
  const [faltaStock, setFaltaStock] = useState<DetalleStock[] | null>(null);
  const [exito, setExito] = useState<Exito | null>(null);

  const ahora = modo === 'ahora';
  const delivery = modo === 'delivery';
  const entrega = useEntregaDelivery(cliente?.id ?? null, delivery);

  const disponibles = useMemo(
    () => new Map((stock.data ?? []).map((f) => [f.productoId, f.disponible])),
    [stock.data],
  );
  const porId = useMemo(() => new Map(productos.map((p) => [p.id, p])), [productos]);

  const subtotales = lineas.map((l) =>
    subtotalLinea({ productoId: String(l.productoId), cantidad: l.cantidad }, productos),
  );
  const subtotal = subtotales.reduce<number>((t, s) => t + (s ?? 0), 0);
  const descuentoCentimos = Math.min(centimosDe(descuento) ?? 0, subtotal);
  const total = subtotal - descuentoCentimos + entrega.envioCentimos;
  const descuentoInvalido = descuento.trim() !== '' && centimosDe(descuento) === null;
  const cantidadesValidas = lineas.length > 0 && subtotales.every((s) => s !== null);
  const guardando =
    registrarMostrador.isPending || crearPedido.isPending || registrarAdelanto.isPending;

  const faltaModo = faltaParaModo({
    modo,
    hayCliente: cliente !== null,
    direccion: entrega.direccion,
    fechaCompromiso,
    hoy,
  });
  const adelanto = evaluarAdelanto({
    abierto: adelantoAbierto && !ahora,
    values: adelantoValues,
    total,
  });
  const mostrados = montosMostrados(total, pagos);
  const cobro = evaluarCobro({
    total,
    lineas: pagos.map((p, i) => ({ ...p.values, monto: mostrados[i] ?? '' })),
    fiado: fiado && cliente !== null,
    conCliente: cliente !== null,
  });

  const datosListos =
    cantidadesValidas && !descuentoInvalido && !entrega.envioInvalido && !guardando;
  const puedeConfirmar = ahora
    ? cobro.ok && datosListos
    : datosListos && total > 0 && faltaModo === null && adelanto.error === null;
  const avisoModo =
    lineas.length === 0 ? 'Agrega al menos un producto' : (faltaModo ?? adelanto.error);
  const aviso =
    !cantidadesValidas && lineas.length > 0
      ? 'Revisa las cantidades'
      : ahora
        ? cobro.mensaje
        : avisoModo;

  // Solo la venta "ahora" exige stock; crear pedidos ya no falla por falta de existencias.
  const alFallar = (err: unknown) => {
    if (err instanceof ApiError && err.code === 'STOCK_INSUFICIENTE') {
      setFaltaStock(Array.isArray(err.details) ? (err.details as DetalleStock[]) : []);
    }
  };

  /** Crea el pedido y, si hay adelanto, lo registra; si el adelanto falla, el pedido ya existe. */
  const guardarPedido = async (json: Parameters<typeof crearPedido.mutateAsync>[0]) => {
    let creado: { id: number };
    try {
      creado = await crearPedido.mutateAsync(json);
    } catch {
      return; // el aviso del error ya lo muestra la mutación
    }
    const registrado = adelanto.pago
      ? await registrarAdelanto.mutateAsync({ pedidoId: creado.id, pago: adelanto.pago }).then(
          () => true,
          () => false,
        )
      : false;
    const aviso = avisoAdelanto(adelanto.pago, registrado);
    if (aviso) toast.error(aviso);
    void navigate({ to: '/ventas/pedidos/$id', params: { id: String(creado.id) } });
  };

  const confirmar = () => {
    const items = lineas.flatMap((l) => {
      const p = porId.get(l.productoId);
      const cantidad = p ? parseCantidad(l.cantidad, p.unidad) : null;
      return cantidad === null ? [] : [{ productoId: l.productoId, cantidad }];
    });
    const solicitud = armarSolicitud({
      modo,
      clienteId: cliente?.id ?? null,
      items,
      descuento: descuentoCentimos,
      notas,
      pagos: cobro.pagos.flatMap(({ linea, monto }) => {
        const p = pagos[linea];
        return p ? [aPagoInput(p.values, monto)] : [];
      }),
      fechaCompromiso,
      direccion: entrega.direccion,
      costoEnvio: entrega.envioCentimos,
    });
    if (!solicitud) return;
    if (solicitud.endpoint === 'pedido') {
      void guardarPedido(solicitud.json);
      return;
    }
    registrarMostrador.mutate(solicitud.json, {
      onSuccess: (r) =>
        setExito({
          id: r.id,
          total: r.total,
          pagado: r.totalPagado,
          saldo: r.saldo,
          vuelto: cobro.vuelto,
        }),
      onError: alFallar,
    });
  };

  if (exito) return <PantallaExito exito={exito} onNueva={onNueva} />;

  return (
    <div className="space-y-4">
      <ModoEntregaSelector
        entrega={tipoEntrega}
        onEntrega={setTipoEntrega}
        seLoLlevaAhora={seLoLlevaAhora}
        onSeLoLlevaAhora={setSeLoLlevaAhora}
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-4">
          <BloqueCliente
            modo={modo}
            cliente={cliente}
            onCliente={(c) => {
              setCliente(c);
              entrega.elegir('');
              if (!c) setFiado(false);
            }}
          />
          <ProductosYLineas
            productos={productos}
            lineas={lineas}
            subtotales={subtotales}
            disponibles={stock.data ? disponibles : null}
            limitarStock={ahora}
            onAgregar={agregar}
            onMover={mover}
            onEscribir={escribir}
          />
        </div>

        <div className="space-y-4">
          <DatosVenta
            modo={modo}
            fechaCompromiso={fechaCompromiso}
            onFecha={setFechaCompromiso}
            entrega={entrega}
            descuento={descuento}
            onDescuento={setDescuento}
            descuentoInvalido={descuentoInvalido}
            notas={notas}
            onNotas={setNotas}
          />

          {ahora ? (
            <BloqueCobro
              pagos={pagos}
              onPagos={setPagos}
              mostrados={mostrados}
              fiado={fiado}
              onFiado={setFiado}
              hayCliente={cliente !== null}
            />
          ) : (
            <BloqueAdelanto
              abierto={adelantoAbierto}
              onAbrir={setAdelantoAbierto}
              values={adelantoValues}
              onChange={setAdelantoValues}
              error={adelanto.error}
            />
          )}
        </div>
      </div>

      <BarraFija className="space-y-2">
        {aviso && (
          <p role="status" className="text-sm font-medium text-foreground">
            {aviso}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Total
            <span
              className="block text-3xl leading-none font-semibold text-foreground tabular-nums"
              data-testid="total"
            >
              {formatSoles(total)}
            </span>
          </p>
          <SubmitButton
            type="button"
            size="lg"
            className="h-14 min-w-44 text-base"
            pendiente={guardando}
            textoPendiente="Registrando…"
            disabled={!puedeConfirmar}
            onClick={confirmar}
          >
            {TEXTO_CONFIRMAR[modo]}
          </SubmitButton>
        </div>
      </BarraFija>

      <FaltaStockDialog detalles={faltaStock} onClose={() => setFaltaStock(null)} />
    </div>
  );
}
