import {
  CLAVES_PLANTILLA,
  type ClavePlantilla,
  PLANTILLAS_WHATSAPP_DEFAULT,
} from '@leche/back/contract';
import { useState } from 'react';
import { useConfig } from '@/features/auth/hooks/useMe';
import { EstadoError, ListaSkeleton } from '@/shared/components/Estados';
import { PageHeader } from '@/shared/components/PageHeader';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { useGuardarConfiguracion } from '../hooks/useAdmin';
import { PlantillaCampo } from './PlantillaCampo';

type Config = Record<string, string | undefined>;
type Textos = Record<ClavePlantilla, string>;

/** Lo guardado vacío significa "usar el predeterminado": en pantalla se muestra ese texto. */
const inicial = (config: Config): Textos =>
  Object.fromEntries(
    CLAVES_PLANTILLA.map((k) => [k, config[k]?.trim() || PLANTILLAS_WHATSAPP_DEFAULT[k]]),
  ) as Textos;

export function WhatsAppPage() {
  const query = useConfig();
  return (
    <>
      <PageHeader descripcion="Los textos que se envían al cliente al avisarle por WhatsApp." />
      {query.isPending ? (
        <ListaSkeleton filas={3} />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <Formulario config={query.data} />
      )}
    </>
  );
}

function Formulario({ config }: { config: Config }) {
  const guardar = useGuardarConfiguracion();
  const [textos, setTextos] = useState<Textos>(() => inicial(config));
  const original = inicial(config);
  const sinCambios = CLAVES_PLANTILLA.every((k) => textos[k] === original[k]);
  const nombreNegocio = config.nombre_negocio ?? 'Tu negocio';

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await guardar.mutateAsync({
      nombre_negocio: nombreNegocio,
      // Un texto igual al predeterminado se guarda vacío para seguir al predeterminado.
      ...(Object.fromEntries(
        CLAVES_PLANTILLA.map((k) => [
          k,
          textos[k].trim() === PLANTILLAS_WHATSAPP_DEFAULT[k] ? '' : textos[k].trim(),
        ]),
      ) as Textos),
    });
  };

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="max-w-2xl space-y-4">
      {CLAVES_PLANTILLA.map((k) => (
        <PlantillaCampo
          key={k}
          clave={k}
          value={textos[k]}
          onChange={(v) => setTextos((t) => ({ ...t, [k]: v }))}
          nombreNegocio={nombreNegocio}
        />
      ))}
      <div className="sticky bottom-0 -mx-4 border-t bg-background/95 p-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <SubmitButton pendiente={guardar.isPending} disabled={sinCambios}>
          Guardar mensajes
        </SubmitButton>
      </div>
    </form>
  );
}
