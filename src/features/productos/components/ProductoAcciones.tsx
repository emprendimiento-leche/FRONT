import { Link } from '@tanstack/react-router';
import { History, Pencil, Power, Tag } from 'lucide-react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { ConfirmarDesactivacion } from '@/shared/components/ConfirmarDesactivacion';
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
  const cambiarEstado = () =>
    actualizar.mutate({
      id: producto.id,
      cambios: { activo: !producto.activo },
      mensaje: producto.activo ? 'Producto desactivado' : 'Producto activado',
    });
  return (
    <div className="flex flex-wrap gap-1 md:flex-nowrap md:whitespace-nowrap">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/inventario" search={{ tab: 'kardex', producto: producto.id }}>
          <History aria-hidden /> Ver kardex
        </Link>
      </Button>
      <SoloRol roles={['admin']}>
        <Button variant="ghost" size="sm" onClick={() => onEditar(producto)}>
          <Pencil aria-hidden /> Editar
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onPrecio(producto)}>
          <Tag aria-hidden /> Cambiar precio
        </Button>
        {producto.activo ? (
          <ConfirmarDesactivacion
            entidad="el producto"
            nombre={producto.nombre}
            onConfirm={cambiarEstado}
            disabled={actualizar.isPending}
          />
        ) : (
          <Button variant="ghost" size="sm" onClick={cambiarEstado} disabled={actualizar.isPending}>
            <Power aria-hidden /> Activar
          </Button>
        )}
      </SoloRol>
    </div>
  );
}
