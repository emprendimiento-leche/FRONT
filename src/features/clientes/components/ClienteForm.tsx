import {
  type ClienteCreate,
  clienteCreate,
  TIPOS_DOCUMENTO,
  type TipoDocumento,
} from '@leche/back/contract';
import type { FormEvent } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Campo } from '@/shared/components/Campo';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Textarea } from '@/shared/ui/textarea';
import type { ClienteDetalle, ClienteResumen } from '../api/clientes';
import { useActualizarCliente, useCrearCliente } from '../hooks/useClientes';

const SIN_DOCUMENTO = 'ninguno';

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

export function ClienteForm({ cliente, compacto = false, onDone }: Props) {
  const crear = useCrearCliente();
  const actualizar = useActualizarCliente();
  const editando = cliente !== undefined;
  const { register, control, handleSubmit, setError, formState } = useForm<Valores>({
    defaultValues: {
      nombre: cliente?.nombre ?? '',
      telefono: cliente?.telefono ?? '',
      documentoTipo: cliente?.documentoTipo ?? SIN_DOCUMENTO,
      documento: cliente?.documento ?? '',
      email: cliente?.email ?? '',
      notas: cliente && 'notas' in cliente ? (cliente.notas ?? '') : '',
      direccion: '',
      distrito: '',
    },
  });
  const { errors } = formState;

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
          {...register('nombre')}
        />
      </Campo>
      <Campo id="cli-telefono" label="Teléfono (opcional)" error={errors.telefono?.message}>
        <Input id="cli-telefono" type="tel" autoComplete="off" {...register('telefono')} />
      </Campo>
      <div className="grid grid-cols-[8rem_1fr] gap-3">
        <Campo id="cli-doc-tipo" label="Documento" error={errors.documentoTipo?.message}>
          <Controller
            control={control}
            name="documentoTipo"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="cli-doc-tipo" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SIN_DOCUMENTO}>Ninguno</SelectItem>
                  {TIPOS_DOCUMENTO.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Campo>
        <Campo id="cli-documento" label="Número" error={errors.documento?.message}>
          <Input
            id="cli-documento"
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={!!errors.documento}
            {...register('documento')}
          />
        </Campo>
      </div>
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
      <Button type="submit" className="w-full" disabled={pendiente}>
        {pendiente ? 'Guardando…' : editando ? 'Guardar cambios' : 'Guardar cliente'}
      </Button>
    </form>
  );
}
