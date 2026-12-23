import { useQuery } from '@tanstack/react-query';
import { api } from '../../../shared/api';
import { ApiError } from '../../../shared/api/client.mjs';
import type { User } from '../../../shared/types/domain';
export function useSessionQuery() {
  return useQuery<User | null>({
    queryKey: ['session'],
    queryFn: async ({ signal }) => {
      try { return await api.get<User>('/auth/session', signal); }
      catch (caught) { if (caught instanceof ApiError && caught.status === 401) return null; throw caught; }
    }
  });
}
