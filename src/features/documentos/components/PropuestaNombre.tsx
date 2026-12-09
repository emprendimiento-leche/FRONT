import { Button } from '@/shared/ui/button';

/** Pregunta antes de sobrescribir un nombre que el usuario escribió a mano. */
export function PropuestaNombre({
  propuesta,
  etiqueta,
  onReemplazar,
  onMantener,
}: {
  propuesta: string | null;
  etiqueta: string;
  onReemplazar: () => void;
  onMantener: () => void;
}) {
  if (!propuesta) return null;
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-2 rounded-md border bg-muted px-3 py-2 text-sm"
    >
      <p className="min-w-0 flex-1">
        {etiqueta}: <strong>{propuesta}</strong>. ¿Reemplazar lo que escribiste?
      </p>
      <Button type="button" size="sm" onClick={onReemplazar}>
        Reemplazar
      </Button>
      <Button type="button" size="sm" variant="outline" onClick={onMantener}>
        Mantener el mío
      </Button>
    </div>
  );
}
