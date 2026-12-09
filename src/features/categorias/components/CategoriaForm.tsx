import { zodResolver } from '@hookform/resolvers/zod';
import { categoriaInput } from '@leche/back/contract';
import { useForm } from 'react-hook-form';
import '@/shared/lib/zod';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import type { Categoria } from '../api/categorias';
import { useActualizarCategoria, useCrearCategoria } from '../hooks/useCategorias';

export function CategoriaForm({
  categoria,
  onDone,
}: {
  categoria?: Categoria;
  onDone: () => void;
}) {
  const crear = useCrearCategoria();
  const actualizar = useActualizarCategoria();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(categoriaInput),
    defaultValues: { nombre: categoria?.nombre ?? '' },
  });

  const onSubmit = handleSubmit(async ({ nombre }) => {
    if (categoria) {
      await actualizar.mutateAsync({
        id: categoria.id,
        cambios: { nombre },
        mensaje: 'Categoría renombrada',
      });
    } else {
      await crear.mutateAsync(nombre);
    }
    onDone();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="nombre-categoria">Nombre</Label>
        <Input
          id="nombre-categoria"
          autoFocus
          aria-invalid={!!formState.errors.nombre}
          {...register('nombre')}
        />
        {formState.errors.nombre && (
          <p role="alert" className="text-sm text-destructive">
            {formState.errors.nombre.message}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <SubmitButton pendiente={crear.isPending || actualizar.isPending}>
          {categoria ? 'Guardar' : 'Crear categoría'}
        </SubmitButton>
      </div>
    </form>
  );
}
