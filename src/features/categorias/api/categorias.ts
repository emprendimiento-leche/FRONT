import type { CategoriaUpdate } from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export const fetchCategorias = () =>
  unwrap(client.api.v1.categorias.$get({ query: { limit: '100' } }));

export const crearCategoria = (nombre: string) =>
  unwrap(client.api.v1.categorias.$post({ json: { nombre } }));

export const actualizarCategoria = (id: number, json: CategoriaUpdate) =>
  unwrap(client.api.v1.categorias[':id'].$patch({ param: { id: String(id) }, json }));

export type Categoria = Awaited<ReturnType<typeof fetchCategorias>>['items'][number];
