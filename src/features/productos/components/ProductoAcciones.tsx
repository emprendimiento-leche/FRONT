import { Link } from '@tanstack/react-router';
import { History, Pencil, Power, PowerOff, Tag } from 'lucide-react';
import { useState } from 'react';
import { SoloRol } from '@/features/auth/components/SoloRol';
import { ConfirmarDesactivacionDialog } from '@/shared/components/ConfirmarDesactivacion';
import { MenuAcciones } from '@/shared/components/MenuAcciones';
import { Button } from '@/shared/ui/button';
import { DropdownMenuItem } from '@/shared/ui/dropdown-menu';
import type { Producto } from '../api/productos';
import { useActualizarProducto } from '../hooks/useProductos';

const itemKardex = (producto: Producto) => (
  <DropdownMenuItem asChild>
    <Link to="/inventario/kardex" search={{ producto: producto.id }}>
      <History aria-hidden /> Ver movimientos
    </Link>
  </DropdownMenuItem>
);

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
  const [confirmando, setConfirmando] = useState(false);
  const cambiarEstado = () =>
    actualizar.mutate({
      id: producto.id,
      cambios: { activo: !producto.activo },
      mensaje: producto.activo ? 'Producto desactivado' : 'Producto activado',
    });
  return (
    <div className="flex items-center gap-1 md:whitespace-nowrap">
      <SoloRol
        roles={['admin']}
        fallback={
          <Button variant="ghost" size="sm" asChild>
            <Link to="/inventario/kardex" search={{ producto: producto.id }}>
              <History aria-hidden /> Ver movimientos
            </Link>
          </Button>
        }
      >
        <Button variant="ghost" size="sm" onClick={() => onEditar(producto)}>
          <Pencil aria-hidden /> Editar
        </Button>
        <MenuAcciones label={`Más acciones de ${producto.nombre}`}>
          <DropdownMenuItem onSelect={() => onPrecio(producto)}>
            <Tag aria-hidden /> Cambiar precio
          </DropdownMenuItem>
          {itemKardex(producto)}
          {producto.activo ? (
            <DropdownMenuItem variant="destructive" onSelect={() => setConfirmando(true)}>
              <PowerOff aria-hidden /> Desactivar
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={cambiarEstado} disabled={actualizar.isPending}>
              <Power aria-hidden /> Activar
            </DropdownMenuItem>
          )}
        </MenuAcciones>
        <ConfirmarDesactivacionDialog
          entidad="el producto"
          nombre={producto.nombre}
          open={confirmando}
          onOpenChange={setConfirmando}
          onConfirm={cambiarEstado}
        />
      </SoloRol>
    </div>
  );
}
