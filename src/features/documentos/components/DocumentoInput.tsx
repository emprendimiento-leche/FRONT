import type { TipoConsulta } from '@leche/back/contract';
import { Link } from '@tanstack/react-router';
import { type ReactNode, useEffect, useRef } from 'react';
import { ApiError } from '@/shared/api/client';
import { Campo } from '@/shared/components/Campo';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import type { DatosConsulta, ExistenteConsulta } from '../api/documentos';
import { esTipoConsulta, useConsultaDocumento } from '../hooks/useConsultaDocumento';

export type OpcionTipo = { value: string; label: string };

const FUENTE: Record<TipoConsulta, string> = { DNI: 'RENIEC', RUC: 'SUNAT' };
const MAX_LARGO: Record<string, number> = { DNI: 8, RUC: 11, CE: 12 };

type Props = {
  /** Prefijo de ids: `${idPrefix}-doc-tipo` y `${idPrefix}-documento`. */
  idPrefix: string;
  tipo: string;
  numero: string;
  onNumero: (numero: string) => void;
  /** Con `onTipo` y `opciones` muestra el selector; sin ellos el tipo queda fijo. */
  onTipo?: (tipo: string) => void;
  opciones?: OpcionTipo[];
  labelNumero?: string;
  /** Error de validación del formulario para el número. */
  error?: string | undefined;
  /** Permite desactivar la consulta (p. ej. al editar sin cambiar el documento). */
  habilitado?: boolean;
  /** Qué se está registrando; el aviso de "ya registrado" depende de esto. */
  entidad: 'cliente' | 'proveedor';
  /** Id de la entidad que se edita, para no avisar de sí misma. */
  idActual?: number;
  onDatos?: (datos: DatosConsulta, tipo: TipoConsulta) => void;
  /** Si se pasa, el aviso de cliente existente ofrece "Usar este cliente". */
  onUsarExistente?: (existente: ExistenteConsulta) => void;
};

/** Selector de tipo + número de documento, con consulta a RENIEC/SUNAT y estado en vivo. */
export function DocumentoInput({
  idPrefix,
  tipo,
  numero,
  onNumero,
  onTipo,
  opciones,
  labelNumero = 'Número',
  error,
  habilitado = true,
  entidad,
  idActual,
  onDatos,
  onUsarExistente,
}: Props) {
  const { query, validez, buscando } = useConsultaDocumento(tipo, numero, habilitado);
  const idNumero = `${idPrefix}-documento`;
  const idEstado = `${idPrefix}-doc-estado`;
  const consultable = esTipoConsulta(tipo);

  const onDatosRef = useRef(onDatos);
  onDatosRef.current = onDatos;
  const datos = query.data?.datos;
  useEffect(() => {
    if (datos && esTipoConsulta(tipo)) onDatosRef.current?.(datos, tipo);
  }, [datos, tipo]);

  const campoNumero = (
    <Campo id={idNumero} label={labelNumero} error={error}>
      <Input
        id={idNumero}
        inputMode="numeric"
        autoComplete="off"
        maxLength={MAX_LARGO[tipo] ?? 12}
        aria-describedby={idEstado}
        value={numero}
        onChange={(e) => onNumero(e.target.value.trim())}
      />
    </Campo>
  );

  const existente = query.data?.existente;
  const mostrarExistente =
    !!existente && !buscando && !(existente.tipo === entidad && existente.id === idActual);

  let linea: ReactNode = null;
  if (consultable && validez === 'invalido') {
    linea = `${tipo} inválido: revisa los dígitos`;
  } else if (buscando) {
    linea = `Buscando en ${FUENTE[tipo as TipoConsulta]}…`;
  } else if (query.isError) {
    linea =
      query.error instanceof ApiError && query.error.status === 404
        ? 'No encontrado'
        : 'Consulta no disponible, completa los datos a mano';
  } else if (query.data) {
    linea = query.data.datos
      ? `Encontrado: ${query.data.datos.nombre}${query.data.fuente === 'demo' ? ' (datos de prueba)' : ''}`
      : existente
        ? null
        : 'Consulta no disponible, completa los datos a mano';
  }

  return (
    <div className="space-y-1.5">
      {opciones && onTipo ? (
        <div className="grid grid-cols-[8rem_1fr] gap-3">
          <Campo id={`${idPrefix}-doc-tipo`} label="Documento" error={undefined}>
            <Select value={tipo} onValueChange={onTipo}>
              <SelectTrigger id={`${idPrefix}-doc-tipo`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {opciones.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>
          {campoNumero}
        </div>
      ) : (
        campoNumero
      )}
      <div id={idEstado} aria-live="polite" className="space-y-1.5 text-sm">
        {linea && (
          <p
            className={
              validez === 'invalido' || query.isError ? 'text-destructive' : 'text-muted-foreground'
            }
          >
            {linea}
          </p>
        )}
        {mostrarExistente && existente && (
          <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted px-3 py-2">
            <p className="min-w-0 flex-1">
              Ya está registrado como {existente.tipo}: <strong>{existente.nombre}</strong>
              {existente.activo ? '' : ' (inactivo)'}
            </p>
            {existente.tipo === 'cliente' && existente.activo && onUsarExistente && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onUsarExistente(existente)}
              >
                Usar este cliente
              </Button>
            )}
            {existente.tipo === 'proveedor' && (
              <Link
                to="/catalogo/proveedores"
                search={{ q: existente.nombre }}
                className="font-medium text-primary underline underline-offset-2"
              >
                Ver proveedor
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
