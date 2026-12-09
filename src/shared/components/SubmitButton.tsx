import { Loader2 } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Button } from '@/shared/ui/button';

type Props = Omit<ComponentProps<typeof Button>, 'asChild'> & {
  /** Verdadero mientras la petición está en curso. */
  pendiente: boolean;
  /** Texto mientras espera. Por defecto "Guardando…". */
  textoPendiente?: string;
};

/** Botón de envío: se deshabilita y muestra spinner y texto mientras espera la API. */
export function SubmitButton({
  pendiente,
  textoPendiente = 'Guardando…',
  disabled,
  type = 'submit',
  children,
  ...props
}: Props) {
  return (
    <Button type={type} disabled={pendiente || disabled} aria-busy={pendiente} {...props}>
      {pendiente ? (
        <>
          <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />
          {textoPendiente}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
