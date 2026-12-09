import type { TipoConsulta } from '@leche/back/contract';
import { client, unwrap } from '@/shared/api/client';

export const fetchConsultaDocumento = (tipo: TipoConsulta, numero: string) =>
  unwrap(client.api.v1.consultas.documento.$get({ query: { tipo, numero } }));

export type ConsultaDocumento = Awaited<ReturnType<typeof fetchConsultaDocumento>>;
export type DatosConsulta = NonNullable<ConsultaDocumento['datos']>;
export type ExistenteConsulta = NonNullable<ConsultaDocumento['existente']>;
