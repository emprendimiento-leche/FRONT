import { useState } from 'react';
import { CargarMas } from '@/shared/components/CargarMas';
import { EstadoError, EstadoVacio, ListaSkeleton } from '@/shared/components/Estados';
import { FiltroSelect } from '@/shared/components/FiltroSelect';
import { PageHeader } from '@/shared/components/PageHeader';
import { formatFecha } from '@/shared/lib/dates';
import type { EntidadAuditoria } from '../api/admin';
import { useAuditoria, useUsuarios } from '../hooks/useAdmin';
import { describirAuditoria } from '../lib/auditoria';

const ENTIDADES: { value: EntidadAuditoria; label: string }[] = [
  { value: 'usuario', label: 'Usuarios' },
  { value: 'configuracion', label: 'Configuración' },
];

export function ActividadPage() {
  const [entidad, setEntidad] = useState<EntidadAuditoria | undefined>();
  const query = useAuditoria(entidad);
  const usuarios = useUsuarios();
  const nombres = new Map(usuarios.data?.map((u) => [String(u.id), u.nombre]));
  const filas = query.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <>
      <PageHeader descripcion="Quién cambió qué y cuándo.">
        <FiltroSelect
          label="Filtrar por tipo"
          todosLabel="Todo"
          value={entidad}
          onChange={(v) => setEntidad(ENTIDADES.find((e) => e.value === v)?.value)}
          options={ENTIDADES}
          className="w-44"
        />
      </PageHeader>
      {query.isPending ? (
        <ListaSkeleton />
      ) : query.isError ? (
        <EstadoError error={query.error} onRetry={() => query.refetch()} />
      ) : filas.length === 0 ? (
        <EstadoVacio titulo="Aún no hay actividad" />
      ) : (
        <ul className="divide-y rounded-lg border bg-card">
          {filas.map((f) => (
            <li key={f.id} className="space-y-0.5 p-3">
              {describirAuditoria(f, (id) => nombres.get(id)).map((frase) => (
                <p key={frase} className="text-sm font-medium">
                  {frase}
                </p>
              ))}
              <p className="text-xs text-muted-foreground">
                {f.usuarioNombre} · {formatFecha(f.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
      <CargarMas
        hasNextPage={query.hasNextPage}
        isFetching={query.isFetchingNextPage}
        onClick={() => void query.fetchNextPage()}
      />
    </>
  );
}
