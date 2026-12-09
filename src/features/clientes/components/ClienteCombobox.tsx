import { dniValido, rucValido, type TipoDocumento } from '@leche/back/contract';
import { Plus, Search, X } from 'lucide-react';
import { type KeyboardEvent, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ResponsiveModal } from '@/shared/components/ResponsiveModal';
import { useDebouncedValue } from '@/shared/lib/debounce';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { type ClienteDetalle, type ClienteResumen, fetchCliente } from '../api/clientes';
import { useBuscarClientes } from '../hooks/useClientes';
import { ClienteForm } from './ClienteForm';

export type ClienteOpcion = {
  id: number;
  nombre: string;
  telefono: string | null;
  distrito: string | null;
  /** Ej. "DNI 45873126"; vacío si el cliente no tiene documento. */
  documento?: string | null;
};

/** Segunda línea del cliente: documento · teléfono · distrito, solo lo que exista. */
export const detalleCliente = (c: {
  documento?: string | null;
  telefono: string | null;
  distrito: string | null;
}): string => [c.documento, c.telefono, c.distrito].filter(Boolean).join(' · ');

export const aOpcion = (c: ClienteDetalle): ClienteOpcion => ({
  id: c.id,
  nombre: c.nombre,
  telefono: c.telefono,
  documento: c.documento ? `${c.documentoTipo} ${c.documento}` : null,
  distrito: c.direcciones.find((d) => d.principal)?.distrito ?? c.direcciones[0]?.distrito ?? null,
});

const opcionDe = (c: ClienteResumen): ClienteOpcion => ({
  id: c.id,
  nombre: c.nombre,
  telefono: c.telefono,
  documento: c.documento ? `${c.documentoTipo} ${c.documento}` : null,
  distrito: c.distritoPrincipal,
});

type Props = {
  id: string;
  value: ClienteOpcion | null;
  onChange: (c: ClienteOpcion | null) => void;
  invalid?: boolean;
};

/** Combobox accesible (patrón ARIA "list autocomplete") con registro rápido de cliente. */
export function ClienteCombobox({ id, value, onChange, invalid }: Props) {
  const listaId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [texto, setTexto] = useState('');
  const [editando, setEditando] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(0);
  const [registrando, setRegistrando] = useState(false);
  const [documento, setDocumento] = useState<{ tipo: TipoDocumento; numero: string } | null>(null);

  const q = useDebouncedValue(texto.trim(), 300);
  const busqueda = useBuscarClientes(editando ? q : '');
  const resultados = busqueda.data?.items ?? [];
  const buscado = texto.trim();
  const tipoBuscado: TipoDocumento | null = dniValido(buscado)
    ? 'DNI'
    : rucValido(buscado)
      ? 'RUC'
      : null;
  // Documento escrito que no coincide con ningún cliente: ofrece consultarlo y registrarlo.
  const ofrecerBusqueda =
    editando &&
    tipoBuscado !== null &&
    q === buscado &&
    !busqueda.isPending &&
    resultados.length === 0;
  const iBuscar = ofrecerBusqueda ? resultados.length : -1;
  const iRegistrar = resultados.length + (ofrecerBusqueda ? 1 : 0);
  const total = iRegistrar + 1; // + "Registrar cliente nuevo"

  const elegir = (c: ClienteOpcion) => {
    onChange(c);
    setEditando(false);
    setTexto('');
    setAbierto(false);
  };
  const abrirRegistro = (doc: { tipo: TipoDocumento; numero: string } | null = null) => {
    setAbierto(false);
    setDocumento(doc);
    setRegistrando(true);
  };
  const usarExistente = async (id: number) => {
    try {
      elegir(aOpcion(await fetchCliente(id)));
      setRegistrando(false);
    } catch {
      toast.error('No se pudo seleccionar el cliente. Intenta de nuevo.');
    }
  };
  const confirmarOpcion = (i: number) => {
    const c = resultados[i];
    if (c) {
      elegir(opcionDe(c));
    } else if (i === iBuscar && tipoBuscado) abrirRegistro({ tipo: tipoBuscado, numero: buscado });
    else abrirRegistro();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!abierto) setAbierto(true);
      else setActivo((a) => (a + 1) % total);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setAbierto(true);
      setActivo((a) => (a - 1 + total) % total);
    } else if (e.key === 'Home' && abierto) {
      e.preventDefault();
      setActivo(0);
    } else if (e.key === 'End' && abierto) {
      e.preventDefault();
      setActivo(total - 1);
    } else if (e.key === 'Enter' && abierto) {
      e.preventDefault(); // no enviar el formulario del pedido
      confirmarOpcion(activo);
    } else if (e.key === 'Escape' && abierto) {
      e.preventDefault();
      setAbierto(false);
    }
  };

  const opcionId = (i: number) => `${listaId}-op-${i}`;
  const mostrado = editando ? texto : (value?.nombre ?? '');

  return (
    <div className="relative">
      <div className="relative">
        <Input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-expanded={abierto}
          aria-controls={listaId}
          aria-autocomplete="list"
          aria-activedescendant={abierto ? opcionId(activo) : undefined}
          aria-invalid={invalid}
          autoComplete="off"
          placeholder="Nombre, teléfono o DNI/RUC"
          className={value ? 'pr-12' : undefined}
          value={mostrado}
          onChange={(e) => {
            setTexto(e.target.value);
            setEditando(true);
            setAbierto(true);
            setActivo(0);
          }}
          onFocus={() => setAbierto(true)}
          onBlur={() => {
            setAbierto(false);
            setEditando(false);
          }}
          onKeyDown={onKeyDown}
        />
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute inset-y-0 right-0"
            aria-label="Quitar cliente"
            onClick={() => {
              onChange(null);
              setTexto('');
              inputRef.current?.focus();
            }}
          >
            <X aria-hidden />
          </Button>
        )}
      </div>
      {value && !editando && detalleCliente(value) && (
        <p className="mt-1 text-sm text-muted-foreground">{detalleCliente(value)}</p>
      )}

      {abierto && (
        // onMouseDown evita que el input pierda el foco (y cierre la lista) antes del clic.
        <ul
          id={listaId}
          aria-label="Clientes"
          // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: patrón combobox ARIA
          role="listbox"
          className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto rounded-md border bg-popover p-1 shadow-md"
          onMouseDown={(e) => e.preventDefault()}
        >
          {busqueda.isPending && (
            <li role="presentation" className="px-3 py-2 text-sm text-muted-foreground">
              Buscando…
            </li>
          )}
          {!busqueda.isPending && resultados.length === 0 && (
            <li role="presentation" className="px-3 py-2 text-sm text-muted-foreground">
              Sin resultados
            </li>
          )}
          {resultados.map((c, i) => (
            <li
              key={c.id}
              id={opcionId(i)}
              // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: patrón combobox ARIA
              role="option"
              aria-selected={value?.id === c.id}
              tabIndex={-1}
              className={cn(
                'min-h-11 cursor-pointer rounded-sm px-3 py-2 text-sm',
                activo === i && 'bg-accent text-accent-foreground',
              )}
              onMouseEnter={() => setActivo(i)}
              onClick={() => confirmarOpcion(i)}
              onKeyDown={() => {}}
            >
              <p className="font-medium">{c.nombre}</p>
              {detalleCliente(opcionDe(c)) && (
                <p className="text-xs text-muted-foreground">{detalleCliente(opcionDe(c))}</p>
              )}
            </li>
          ))}
          {ofrecerBusqueda && tipoBuscado && (
            <li
              id={opcionId(iBuscar)}
              // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: patrón combobox ARIA
              role="option"
              aria-selected={false}
              tabIndex={-1}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border-t px-3 py-2 text-sm font-medium text-primary',
                activo === iBuscar && 'bg-accent',
              )}
              onMouseEnter={() => setActivo(iBuscar)}
              onClick={() => confirmarOpcion(iBuscar)}
              onKeyDown={() => {}}
            >
              <Search className="size-4" aria-hidden /> Buscar {tipoBuscado} {buscado} y registrar
            </li>
          )}
          <li
            id={opcionId(iRegistrar)}
            // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: patrón combobox ARIA
            role="option"
            aria-selected={false}
            tabIndex={-1}
            className={cn(
              'flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border-t px-3 py-2 text-sm font-medium text-primary',
              activo === iRegistrar && 'bg-accent',
            )}
            onMouseEnter={() => setActivo(iRegistrar)}
            onClick={() => abrirRegistro()}
            onKeyDown={() => {}}
          >
            <Plus className="size-4" aria-hidden /> Registrar cliente nuevo
          </li>
        </ul>
      )}

      <ResponsiveModal
        open={registrando}
        onOpenChange={setRegistrando}
        title="Registrar cliente nuevo"
        description="Solo el nombre es obligatorio. El cliente quedará seleccionado en el pedido."
      >
        {registrando && (
          <ClienteForm
            compacto
            {...(documento ? { documentoInicial: documento } : {})}
            onUsarExistente={(id) => void usarExistente(id)}
            onDone={(c) => {
              elegir(aOpcion(c));
              setRegistrando(false);
            }}
          />
        )}
      </ResponsiveModal>
    </div>
  );
}
