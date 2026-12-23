import { useQuery } from '@tanstack/react-query';
import { api } from '../../../shared/api';
import type { Category } from '../../../shared/types/domain';
export function useCategoriesQuery(userId?: string) {
  return useQuery<Category[]>({ queryKey: ['categories', userId], enabled: Boolean(userId), queryFn: ({ signal }) => api.get<Category[]>('/categories', signal) });
}
