import type { AppType } from '@leche/back';
import { hc } from 'hono/client';
import { unwrap } from '@/shared/api/client';

// Cliente aparte: esta página es pública, no debe llevar el encabezado de "Ver como".
const publico = hc<AppType>('/');

export const fetchSeguimiento = (token: string) =>
  unwrap(publico.api.v1.public.seguimiento[':token'].$get({ param: { token } }));

export type Seguimiento = Awaited<ReturnType<typeof fetchSeguimiento>>;
