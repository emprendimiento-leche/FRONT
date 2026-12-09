import { PowerOff } from 'lucide-react';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/ui/alert-dialog';
import { Button } from '@/shared/ui/button';

type DialogoProps = {
  /** Sustantivo en minúscula con su artículo, p. ej. "el producto". */
  entidad: string;
  nombre: string;
  onConfirm: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Diálogo de confirmación controlado (sin botón propio), para abrirlo desde un menú. */
export function ConfirmarDesactivacionDialog({
  entidad,
  nombre,
  onConfirm,
  open,
  onOpenChange,
}: DialogoProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            ¿Desactivar {entidad} «{nombre}»?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Dejará de aparecer en compras y ventas nuevas, pero conserva todo su historial. Puedes
            reactivarlo cuando quieras.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Desactivar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Botón "Desactivar" que pide confirmación antes de ejecutar `onConfirm`. */
export function ConfirmarDesactivacion({
  entidad,
  nombre,
  onConfirm,
  disabled,
}: {
  /** Sustantivo en minúscula con su artículo, p. ej. "el producto". */
  entidad: string;
  nombre: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <AlertDialog open={abierto} onOpenChange={setAbierto}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm" disabled={disabled}>
          <PowerOff aria-hidden /> Desactivar
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            ¿Desactivar {entidad} «{nombre}»?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Dejará de aparecer en compras y ventas nuevas, pero conserva todo su historial. Puedes
            reactivarlo cuando quieras.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Desactivar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
