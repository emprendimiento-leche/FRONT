import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Label } from '@/shared/ui/label';

/**
 * Etiqueta + control + mensaje de error junto al campo. Si el hijo es un único
 * elemento, recibe `aria-invalid` y `aria-describedby` cuando hay error.
 */
export function Campo({
  id,
  label,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  error: string | undefined;
  children: ReactNode;
  className?: string;
}) {
  const control =
    error && isValidElement(children)
      ? cloneElement(children as ReactElement<Record<string, unknown>>, {
          'aria-invalid': true,
          'aria-describedby': `${id}-error`,
        })
      : children;
  return (
    <div className={className ? `space-y-1.5 ${className}` : 'space-y-1.5'}>
      <Label htmlFor={id}>{label}</Label>
      {control}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
