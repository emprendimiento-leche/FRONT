import { client, unwrap } from '@/shared/api/client';

export const fetchMe = () => unwrap(client.api.v1.me.$get());
export const fetchConfig = () => unwrap(client.api.v1.configuracion.$get());
