import {
  type ClienteCreate,
  clienteCreate,
  TIPOS_DOCUMENTO,
  type TipoConsulta,
  type TipoDocumento,
} from '@leche/back/contract';
import type { FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import type { DatosConsulta } from '@/features/documentos/api/documentos';
import { DocumentoInput } from '@/features/documentos/components/DocumentoInput';
import { PropuestaNombre } from '@/features/documentos/components/PropuestaNombre';
import { useNombreAutorrelleno } from '@/features/documentos/hooks/useNombreAutorrelleno';
import { Campo } from '@/shared/components/Campo';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import type { ClienteDetalle, ClienteResumen } from '../api/clientes';
import { useActualizarCliente, useCrearCliente } from '../hooks/useClientes';

const SIN_DOCUMENTO = 'ninguno';
const OPCIONES_TIPO = [
  { value: SIN_DOCUMENTO, label: 'Ninguno' },
  ...TIPOS_DOCUMENTO.map((t) => ({ value: t, label: t })),
];

type Valores = {
  nombre: string;
  telefono: string;
  documentoTipo: string;
  documento: string;
  email: string;
  notas: string;
  direccion: string;
  distrito: string;
};

type Props = {
  /** Si se pasa, edita; si no, crea. */
  cliente?: ClienteDetalle | ClienteResumen;
  /** Documento precargado (p. ej. desde el combobox): la consulta arranca sola. */
  documentoInicial?: { tipo: TipoDocumento; numero: string };
  /** Si se pasa, el aviso de "ya registrado" ofrece usar ese cliente. */
  onUsarExistente?: (clienteId: number) => void;
  /** Versión corta para el registro rápido dentro de un pedido. */
  compacto?: boolean;
  onDone: (cliente: ClienteDetalle) => void;
};

const CAMPOS_ERROR = [
  'nombre',
  'telefono',
  'documentoTipo',
  'documento',
  'email',
  'notas',
] as const;

export function ClienteForm({
  cliente,
  compacto = false,
  documentoInicial,
  onUsarExistente,
  onDone,
}: Props) {
  const crear = useCrearCliente();
  const actualizar = useActualizarCliente();
  const editando = cliente !== undefined;
  const { register, watch, getValues, setValue, handleSubmit, setError, formState } =
    useForm<Valores>({
      defaultValues: {
        nombre: cliente?.nombre ?? '',
        telefono: cliente?.telefono ?? '',
        documentoTipo: cliente?.documentoTipo ?? documentoInicial?.tipo ?? SIN_DOCUMENTO,
        documento: cliente?.documento ?? documentoInicial?.numero ?? '',
        email: cliente?.email ?? '',
        notas: cliente && 'notas' in cliente ? (cliente.notas ?? '') : '',
        direccion: '',
        distrito: '',
      },
    });
  const { errors } = formState;
  const tipoDoc = watch('documentoTipo');
  const numeroDoc = watch('documento');
  const cambioDoc =
    tipoDoc !== (cliente?.documentoTipo ?? SIN_DOCUMENTO) ||
    numeroDoc !== (cliente?.documento ?? '');

  const nombreAuto = useNombreAutorrelleno(
    () => getValues('nombre'),
    (n) => setValue('nombre', n, { shouldDirty: true }),
    editando && !!cliente?.nombre,
  );
  const alRecibirDatos = (datos: DatosConsulta, tipo: TipoConsulta) => {
    nombreAuto.alRecibir(datos.nombre);
    if (tipo !== 'RUC' || editando) return;
    if (datos.direccion && !getValues('direccion').trim()) {
      setValue('direccion', datos.direccion, { shouldDirty: true });
    }
    if (datos.distrito && !getValues('distrito').trim()) {
      setValue('distrito', datos.distrito, { shouldDirty: true });
    }
  };

  const onSubmit = handleSubmit(async (v) => {
    const tipo = v.documentoTipo === SIN_DOCUMENTO ? null : (v.documentoTipo as TipoDocumento);
    const base = {
      nombre: v.nombre,
      telefono: v.telefono,
      documentoTipo: tipo,
      documento: v.documento,
      ...(compacto ? {} : { email: v.email, notas: v.notas }),
    };
    const payload: ClienteCreate = {
      ...base,
      ...(!editando && v.direccion.trim()
        ? { direccion: { direccion: v.direccion, distrito: v.distrito } }
        : {}),
    };
    // Mismas reglas que la API (nombre, documento por tipo, email…).
    const r = clienteCreate.safeParse(payload);
    if (!r.success) {
      for (const issue of r.error.issues) {
        const campo = issue.path[0] === 'direccion' ? 'direccion' : String(issue.path[0]);
        const destino =
          (CAMPOS_ERROR as readonly string[]).includes(campo) || campo === 'direccion';
        if (destino) setError(campo as keyof Valores, { message: issue.message });
      }
      return;
    }
    const detalle = editando
      ? await actualizar.mutateAsync({ id: cliente.id, cambios: base })
      : await crear.mutateAsync(payload);
    onDone(detalle);
  });

  // El formulario puede vivir dentro de otro (portal): que el submit no suba al padre.
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.stopPropagation();
    void onSubmit(e);
  };
  const pendiente = crear.isPending || actualizar.isPending;

  return (
    <form onSubmit={enviar} noValidate className="space-y-4">
      <Campo id="cli-nombre" label="Nombre" error={errors.nombre?.message}>
        <Input
          id="cli-nombre"
          autoComplete="off"
          aria-invalid={!!errors.nombre}
          {...register('nombre', { onChange: nombreAuto.marcarManual })}
        />
      </Campo>
      <PropuestaNombre
        propuesta={nombreAuto.propuesta}
        etiqueta="La consulta devolvió"
        onReemplazar={nombreAuto.reemplazar}
        onMantener={nombreAuto.mantener}
      />
      <Campo id="cli-telefono" label="Teléfono (opcional)" error={errors.telefono?.message}>
        <Input
          id="cli-telefono"
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          {...register('telefono')}
        />
      </Campo>
      <DocumentoInput
        idPrefix="cli"
        entidad="cliente"
        tipo={tipoDoc}
        numero={numeroDoc}
        opciones={OPCIONES_TIPO}
        onTipo={(t) => setValue('documentoTipo', t, { shouldDirty: true })}
        onNumero={(n) => setValue('documento', n, { shouldDirty: true })}
        error={errors.documento?.message ?? errors.documentoTipo?.message}
        habilitado={!editando || cambioDoc}
        {...(editando ? { idActual: cliente.id } : {})}
        onDatos={alRecibirDatos}
        {...(onUsarExistente ? { onUsarExistente: (e) => onUsarExistente(e.id) } : {})}
      />
      {!compacto && (
        <>
          <Campo id="cli-email" label="Email (opcional)" error={errors.email?.message}>
            <Input id="cli-email" type="email" autoComplete="off" {...register('email')} />
          </Campo>
          <Campo id="cli-notas" label="Notas (opcional)" error={errors.notas?.message}>
            <Textarea id="cli-notas" rows={2} {...register('notas')} />
          </Campo>
        </>
      )}
      {!editando && (
        <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
          <Campo id="cli-direccion" label="Dirección (opcional)" error={errors.direccion?.message}>
            <Input id="cli-direccion" autoComplete="off" {...register('direccion')} />
          </Campo>
          <Campo id="cli-distrito" label="Distrito" error={undefined}>
            <Input id="cli-distrito" autoComplete="off" {...register('distrito')} />
          </Campo>
        </div>
      )}
      <SubmitButton className="w-full" pendiente={pendiente}>
        {editando ? 'Guardar cambios' : 'Guardar cliente'}
      </SubmitButton>
    </form>
  );
}
