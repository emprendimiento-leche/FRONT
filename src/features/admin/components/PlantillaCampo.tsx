import {
  type ClavePlantilla,
  PLACEHOLDERS,
  PLANTILLAS_WHATSAPP_DEFAULT,
  renderPlantilla,
} from '@leche/back/contract';
import { RotateCcw } from 'lucide-react';
import { useId, useRef } from 'react';
import { Button } from '@/shared/ui/button';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { PLACEHOLDER_LABEL, PLANTILLA_TITULO, VALORES_EJEMPLO } from '../lib/plantillas';

export const MAX_PLANTILLA = 500;

type Props = {
  clave: ClavePlantilla;
  value: string;
  onChange: (v: string) => void;
  nombreNegocio: string;
};

/** Un mensaje: texto editable, chips que insertan placeholders en el cursor y vista previa. */
export function PlantillaCampo({ clave, value, onChange, nombreNegocio }: Props) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const predeterminado = PLANTILLAS_WHATSAPP_DEFAULT[clave];

  const insertar = (placeholder: string) => {
    const el = ref.current;
    const ini = el?.selectionStart ?? value.length;
    const fin = el?.selectionEnd ?? ini;
    const marca = `{${placeholder}}`;
    const nuevo = value.slice(0, ini) + marca + value.slice(fin);
    if (nuevo.length > MAX_PLANTILLA) return;
    onChange(nuevo);
    const cursor = ini + marca.length;
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(cursor, cursor);
    });
  };

  const vista = renderPlantilla(value.trim() || predeterminado, {
    ...VALORES_EJEMPLO,
    negocio: nombreNegocio,
  });

  return (
    <section className="space-y-3 rounded-lg border bg-card p-4">
      <div className="space-y-1.5">
        <Label htmlFor={id} className="text-base">
          {PLANTILLA_TITULO[clave]}
        </Label>
        <Textarea
          id={id}
          ref={ref}
          rows={4}
          maxLength={MAX_PLANTILLA}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <p className="text-right text-xs text-muted-foreground tabular-nums">
          {value.length}/{MAX_PLANTILLA}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-sm text-muted-foreground">Toca para insertar en el mensaje:</p>
        <ul className="flex flex-wrap gap-2">
          {PLACEHOLDERS.map((p) => (
            <li key={p}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                aria-label={`Insertar ${PLACEHOLDER_LABEL[p]}`}
                onClick={() => insertar(p)}
              >
                {PLACEHOLDER_LABEL[p]}
              </Button>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium">Así lo verá el cliente</p>
        <output className="block rounded-lg rounded-tl-none bg-muted p-3 text-sm whitespace-pre-wrap">
          {vista}
        </output>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={value === predeterminado}
        onClick={() => onChange(predeterminado)}
      >
        <RotateCcw aria-hidden /> Restaurar texto predeterminado
      </Button>
    </section>
  );
}
