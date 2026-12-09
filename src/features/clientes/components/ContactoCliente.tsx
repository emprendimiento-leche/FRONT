import { telefonoWhatsApp, urlWhatsApp } from '@leche/back/contract';
import { MessageCircle, Phone } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

const ENLACE =
  'inline-flex min-h-11 items-center gap-1.5 rounded-md border px-2.5 text-sm font-medium hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

/** Teléfono del cliente con acciones "Llamar" (tel:) y "WhatsApp" (solo si es un celular válido). */
export function ContactoCliente({
  nombre,
  telefono,
  className,
  compacto = false,
}: {
  nombre: string;
  telefono: string | null | undefined;
  className?: string;
  /** Teléfono como enlace de llamada y WhatsApp solo con ícono (tarjetas del tablero). */
  compacto?: boolean;
}) {
  if (!telefono) return null;
  const wa = telefonoWhatsApp(telefono) ? urlWhatsApp(telefono, '') : null;
  if (compacto) {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        <a
          href={`tel:${telefono}`}
          aria-label={`Llamar a ${nombre}`}
          className="inline-flex min-h-11 items-center gap-1 text-primary underline md:min-h-6"
        >
          <Phone className="size-3.5" aria-hidden /> {telefono}
        </a>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp a ${nombre}`}
            className="inline-flex size-11 items-center justify-center rounded-md text-primary hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none md:size-7"
          >
            <MessageCircle className="size-4" aria-hidden />
          </a>
        )}
      </div>
    );
  }
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className="text-sm tabular-nums">{telefono}</span>
      <a href={`tel:${telefono}`} className={ENLACE} aria-label={`Llamar a ${nombre}`}>
        <Phone className="size-4" aria-hidden /> Llamar
      </a>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className={ENLACE}
          aria-label={`WhatsApp a ${nombre}`}
        >
          <MessageCircle className="size-4" aria-hidden /> WhatsApp
        </a>
      )}
    </div>
  );
}
