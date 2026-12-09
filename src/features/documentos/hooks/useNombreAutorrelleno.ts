import { useCallback, useRef, useState } from 'react';

/**
 * Decide qué hacer con el nombre que llega de una consulta: rellena si está vacío
 * o si lo puso una consulta anterior; si el usuario lo escribió, propone y espera.
 */
export function useNombreAutorrelleno(
  leer: () => string,
  escribir: (nombre: string) => void,
  escritoAMano = false,
) {
  const manual = useRef(escritoAMano);
  const [propuesta, setPropuesta] = useState<string | null>(null);

  const alRecibir = useCallback(
    (nombre: string) => {
      const actual = leer().trim();
      if (actual === '' || !manual.current) {
        escribir(nombre);
        manual.current = false;
        setPropuesta(null);
      } else if (actual !== nombre) setPropuesta(nombre);
    },
    [leer, escribir],
  );

  return {
    propuesta,
    alRecibir,
    /** Llamar cuando el usuario edita el nombre. */
    marcarManual: () => {
      manual.current = true;
      setPropuesta(null);
    },
    reemplazar: () => {
      if (propuesta) escribir(propuesta);
      manual.current = false;
      setPropuesta(null);
    },
    mantener: () => setPropuesta(null),
  };
}
