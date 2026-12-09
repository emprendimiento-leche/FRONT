import { useQuery } from '@tanstack/react-query';
import { qk } from '@/shared/api/keys';
import { fetchConfig, fetchMe } from '../api/auth';

export const useMe = () => useQuery({ queryKey: qk.me, queryFn: fetchMe, staleTime: 5 * 60_000 });
export const useConfig = () =>
  useQuery({ queryKey: qk.config, queryFn: fetchConfig, staleTime: 5 * 60_000 });
