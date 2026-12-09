import { type EstadoPedido, requiereNota } from '@leche/back/contract';
import { Ban } from 'lucide-react';
import type { ReactNode } from 'react';
import { MenuAcciones } from '@/shared/components/MenuAcciones';
import { Button } from '@/shared/ui/button';
import { DropdownMenuItem } from '@/shared/ui/dropdown-menu';

const ACCION: Record<EstadoPedido, string> = {
  pendiente: 'Pendiente',
  confirmado: 'Confirmar',
  preparado: 'Preparar',
  enviado: 'Enviar',
  entregado: 'Marcar entregado',
  listo_retiro: 'Listo para retiro',
  retirado: 'Marcar retirado',
  cancelado: 'Cancelar pedido',
};

export const accionLabel = (desde: EstadoPedido, hacia: EstadoPedido) =>
  requiereNota(desde, hacia) ? 'Devolver a preparado' : ACCION[hacia];

type Props = {
  id: number;
  desde: EstadoPedido;
  /** Estados permitidos para el usuario actual (viene de la API). */
  siguientes: readonly EstadoPedido[];
  onCambiar: (hacia: EstadoPedido) => void;
  disabled?: boolean;
  className?: string;
  /** Acciones extra para el menú "⋯" (p. ej. avisar por WhatsApp). */
  extras?: ReactNode;
};

/** Botones de transición: el principal destacado, el resto en contorno y "Cancelar" en un menú. */
export function AccionesPedido({
  id,
  desde,
  siguientes,
  onCambiar,
  disabled,
  className,
  extras,
}: Props) {
  const directas = siguientes.filter((h) => h !== 'cancelado');
  const puedeCancelar = siguientes.includes('cancelado');
  const principal = directas.find((h) => !requiereNota(desde, h));
  if (directas.length === 0 && !puedeCancelar && !extras) return null;
  return (
    <div className={className ?? 'flex flex-wrap items-center gap-2'}>
      {directas.map((h) => (
        <Button
          key={h}
          type="button"
          size="sm"
          variant={h === principal ? 'default' : 'outline'}
          disabled={disabled}
          aria-label={accionLabel(desde, h)}
          onClick={() => onCambiar(h)}
        >
          {requiereNota(desde, h) ? 'Devolver' : accionLabel(desde, h)}
        </Button>
      ))}
      {(puedeCancelar || extras) && (
        <MenuAcciones label={`Más acciones del pedido ${id}`}>
          {extras}
          {puedeCancelar && (
            <DropdownMenuItem variant="destructive" onSelect={() => onCambiar('cancelado')}>
              <Ban aria-hidden /> Cancelar pedido
            </DropdownMenuItem>
          )}
        </MenuAcciones>
      )}
    </div>
  );
}
