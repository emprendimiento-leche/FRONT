import { Pencil, Power, PowerOff, Tag } from 'lucide-react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { Button } from '@/shared/ui/button';
import type { Producto } from '../api/productos';
import { useActualizarProducto } from '../hooks/useProductos';

export function ProductoAcciones({
  producto,
  onEditar,
  onPrecio,
}: {
  producto: Producto;
  onEditar: (p: Producto) => void;
  onPrecio: (p: Producto) => void;
}) {
  const actualizar = useActualizarProducto();
  const alternar = () =>
    actualizar.mutate({
      id: producto.id,
      cambios: { activo: !producto.activo },
      mensaje: producto.activo ? 'Producto desactivado' : 'Producto activado',
    });
  return (
    <SoloRol roles={['admin']}>
      <div className="flex flex-wrap gap-1 md:flex-nowrap md:whitespace-nowrap">
        <Button variant="ghost" size="sm" onClick={() => onEditar(producto)}>
          <Pencil aria-hidden /> Editar
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onPrecio(producto)}>
          <Tag aria-hidden /> Cambiar precio
        </Button>
        <Button variant="ghost" size="sm" onClick={alternar} disabled={actualizar.isPending}>
          {producto.activo ? <PowerOff aria-hidden /> : <Power aria-hidden />}
          {producto.activo ? 'Desactivar' : 'Activar'}
        </Button>
      </div>
    </SoloRol>
  );
}
