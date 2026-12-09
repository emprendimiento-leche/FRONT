import { AGRUPACIONES, type Agrupacion, hoyLima } from '@leche/back/contract';
import { useId, useState } from 'react';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import type { Periodo } from '../hooks/usePeriodo';
import { PRESET_LABEL, PRESETS, type Preset, rangoDePreset } from '../lib/periodo';

const AGRUPAR_LABEL: Record<Agrupacion, string> = {
  dia: 'Por día',
  semana: 'Por semana',
  mes: 'Por mes',
};

const selectClass =
  'h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

/**
 * Selector de período compartido. Los presets rellenan el rango; "Personalizado" muestra dos
 * fechas. `mostrarAgrupar` añade el selector por día/semana/mes (solo páginas con serie).
 */
export function PeriodoSelector({
  periodo,
  mostrarAgrupar = false,
}: {
  periodo: Pick<Periodo, 'desde' | 'hasta' | 'agrupar' | 'preset' | 'setRango' | 'setAgrupar'>;
  mostrarAgrupar?: boolean;
}) {
  const id = useId();
  const { desde, hasta, agrupar, preset, setRango, setAgrupar } = periodo;
  // Un rango que coincide con un preset igual puede estar en modo "Personalizado".
  const [manual, setManual] = useState(false);
  const modo: Preset = manual ? 'personalizado' : preset;

  const elegir = (p: Preset) => {
    setManual(p === 'personalizado');
    if (p !== 'personalizado') setRango(rangoDePreset(p, hoyLima()));
  };

  return (
    <fieldset className="mb-4 flex flex-wrap items-end gap-3 border-0 p-0">
      <legend className="sr-only">Período del reporte</legend>
      <div className="min-w-40 flex-1 sm:flex-none">
        <Label htmlFor={`${id}-preset`} className="mb-1 block text-xs text-muted-foreground">
          Período
        </Label>
        <select
          id={`${id}-preset`}
          className={selectClass}
          value={modo}
          onChange={(e) => elegir(e.target.value as Preset)}
        >
          {PRESETS.map((p) => (
            <option key={p} value={p}>
              {PRESET_LABEL[p]}
            </option>
          ))}
        </select>
      </div>
      {modo === 'personalizado' && (
        <>
          <div className="min-w-36 flex-1 sm:flex-none">
            <Label htmlFor={`${id}-desde`} className="mb-1 block text-xs text-muted-foreground">
              Desde
            </Label>
            <Input
              id={`${id}-desde`}
              type="date"
              className="h-11"
              value={desde}
              max={hasta}
              onChange={(e) => e.target.value && setRango({ desde: e.target.value, hasta })}
            />
          </div>
          <div className="min-w-36 flex-1 sm:flex-none">
            <Label htmlFor={`${id}-hasta`} className="mb-1 block text-xs text-muted-foreground">
              Hasta
            </Label>
            <Input
              id={`${id}-hasta`}
              type="date"
              className="h-11"
              value={hasta}
              min={desde}
              onChange={(e) => e.target.value && setRango({ desde, hasta: e.target.value })}
            />
          </div>
        </>
      )}
      {mostrarAgrupar && (
        <div className="min-w-32 flex-1 sm:flex-none">
          <Label htmlFor={`${id}-agrupar`} className="mb-1 block text-xs text-muted-foreground">
            Agrupar
          </Label>
          <select
            id={`${id}-agrupar`}
            className={selectClass}
            value={agrupar}
            onChange={(e) => setAgrupar(e.target.value as Agrupacion)}
          >
            {AGRUPACIONES.map((a) => (
              <option key={a} value={a}>
                {AGRUPAR_LABEL[a]}
              </option>
            ))}
          </select>
        </div>
      )}
    </fieldset>
  );
}
