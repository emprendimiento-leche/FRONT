import { useNavigate } from '@tanstack/react-router';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { EstadoVacio } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { leerPedir } from '../prefill';
import { CompraForm } from './CompraForm';

export function NuevaCompraPage({ pedir }: { pedir?: string | undefined }) {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader titulo="Nueva compra" descripcion="Registra lo que llegó de tu proveedor." />
      <SoloRol
        roles={['admin', 'bodega']}
        fallback={<EstadoVacio titulo="No tienes permiso para registrar compras" />}
      >
        <CompraForm
          inicial={leerPedir(pedir)}
          onCreada={(id) => void navigate({ to: '/compras/$id', params: { id: String(id) } })}
          onCancelar={() => void navigate({ to: '/compras' })}
        />
      </SoloRol>
    </>
  );
}
