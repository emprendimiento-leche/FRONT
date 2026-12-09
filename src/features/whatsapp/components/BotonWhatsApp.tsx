import type { ClavePlantilla } from '@leche/back/contract';
import { MessageCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { useConfig } from '@/features/auth/hooks/useMe';
import { Button } from '@/shared/ui/button';
import { DropdownMenuItem } from '@/shared/ui/dropdown-menu';
import { type PedidoWhatsApp, urlAviso } from '../lib/mensaje';

type Props = {
  pedido: PedidoWhatsApp;
  clave: ClavePlantilla;
  children?: ReactNode;
  /** `item` se usa dentro de un menú "⋯". */
  variante?: 'boton' | 'item';
  outline?: boolean;
};

/**
 * Enlace a WhatsApp con el mensaje ya escrito (plantilla configurada o predeterminada).
 * Sin celular válido queda deshabilitado y lo dice con texto.
 */
export function BotonWhatsApp({
  pedido,
  clave,
  children = 'Avisar por WhatsApp',
  variante = 'boton',
  outline = false,
}: Props) {
  const { data: config } = useConfig();
  const url = config ? urlAviso(clave, pedido, config) : null;
  const sinCelular = config !== undefined && url === null;

  if (variante === 'item') {
    return url ? (
      <DropdownMenuItem asChild>
        <a href={url} target="_blank" rel="noopener">
          <MessageCircle aria-hidden /> {children}
        </a>
      </DropdownMenuItem>
    ) : (
      <DropdownMenuItem disabled>
        <MessageCircle aria-hidden /> {sinCelular ? 'Sin celular válido' : children}
      </DropdownMenuItem>
    );
  }

  return (
    <span className="inline-flex flex-col items-start gap-0.5">
      {url ? (
        <Button variant={outline ? 'outline' : 'default'} asChild>
          <a href={url} target="_blank" rel="noopener">
            <MessageCircle aria-hidden /> {children}
          </a>
        </Button>
      ) : (
        <Button variant={outline ? 'outline' : 'default'} disabled>
          <MessageCircle aria-hidden /> {children}
        </Button>
      )}
      {sinCelular && <span className="text-xs text-muted-foreground">Sin celular válido</span>}
    </span>
  );
}
