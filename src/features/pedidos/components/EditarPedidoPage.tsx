import { useNavigate, useParams } from '@tanstack/react-router';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { usePedido } from '../hooks/usePedidos';
import { PedidoForm } from './PedidoForm';

export function EditarPedidoPage() {
  const { id } = useParams({ from: '/ventas/pedidos/$id/editar' });
  const navigate = useNavigate();
  const query = usePedido(Number(id));
  const irAlDetalle = () => void navigate({ to: '/ventas/pedidos/$id', params: { id } });
  return (
    <>
      <PageHeader
        titulo={`Editar pedido #${id}`}
        descripcion="Solo se puede editar en estado pendiente."
      />
      <SoloRol
        roles={['admin', 'ventas']}
        fallback={<EstadoVacio titulo="No tienes permiso para editar pedidos" />}
      >
        {query.isPending ? (
          <ListaSkeleton />
        ) : query.isError ? (
          <EstadoError error={query.error} onRetry={() => query.refetch()} />
        ) : query.data.estado !== 'pendiente' ? (
          <EstadoVacio
            titulo="Este pedido ya no se puede editar"
            descripcion="Solo los pedidos pendientes admiten cambios."
          />
        ) : (
          <PedidoForm pedido={query.data} onGuardado={irAlDetalle} onCancelar={irAlDetalle} />
        )}
      </SoloRol>
    </>
  );
}
