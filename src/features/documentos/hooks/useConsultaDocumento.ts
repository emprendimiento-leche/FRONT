import { dniValido, rucValido, type TipoConsulta } from '@leche/back/contract';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/client';
import { qk } from '@/shared/api/keys';
import { useDebouncedValue } from '@/shared/lib/debounce';
import { fetchConsultaDocumento } from '../api/documentos';

/** Solo DNI y RUC se consultan; CE (u otro valor) nunca. */
export const esTipoConsulta = (tipo: string): tipo is TipoConsulta =>
  tipo === 'DNI' || tipo === 'RUC';

export type ValidezDocumento = 'no-consultable' | 'incompleto' | 'invalido' | 'valido';

/** Validación local con las mismas reglas del contract (sin llamar a la API). */
export function validezDocumento(tipo: string, numero: string): ValidezDocumento {
  if (!esTipoConsulta(tipo) || numero === '') return 'no-consultable';
  if (tipo === 'DNI') return dniValido(numero) ? 'valido' : 'incompleto';
  if (numero.length < 11) return 'incompleto';
  return rucValido(numero) ? 'valido' : 'invalido';
}

/** Consulta DNI/RUC (con debounce) solo cuando el número es válido según el contract. */
export function useConsultaDocumento(tipo: string, numero: string, habilitado = true) {
  const clave = `${tipo}:${numero}`;
  const claveEstable = useDebouncedValue(clave, 400);
  const validez = validezDocumento(tipo, numero);
  const vigente = claveEstable === clave;
  const query = useQuery({
    queryKey: qk.consultaDocumento(tipo, numero),
    queryFn: () => fetchConsultaDocumento(tipo as TipoConsulta, numero),
    enabled: habilitado && validez === 'valido' && vigente,
    staleTime: 24 * 60 * 60 * 1000,
    retry: (intentos, error) => !(error instanceof ApiError) && intentos < 1,
  });
  const buscando = habilitado && validez === 'valido' && (!vigente || query.isFetching);
  return { query, validez, buscando };
}
