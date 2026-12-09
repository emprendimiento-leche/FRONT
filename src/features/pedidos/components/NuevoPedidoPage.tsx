import { useNavigate } from '@tanstack/react-router';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { EstadoVacio } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { PedidoForm } from './PedidoForm';

export function NuevoPedidoPage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader titulo="Nuevo pedido" descripcion="Despacho a domicilio o retiro en tienda." />
      <SoloRol
        roles={['admin', 'ventas']}
        fallback={<EstadoVacio titulo="No tienes permiso para crear pedidos" />}
      >
        <PedidoForm
          onGuardado={(id) =>
            void navigate({ to: '/ventas/pedidos/$id', params: { id: String(id) } })
          }
          onCancelar={() => void navigate({ to: '/ventas/pedidos' })}
        />
      </SoloRol>
    </>
  );
}
