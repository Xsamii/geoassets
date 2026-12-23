import { useQuery } from '@tanstack/react-query';
import { api } from '../../../shared/api';
import type { Asset } from '../../../shared/types/domain';
import { validateResult } from '../model/results.mjs';
import { assetKeys } from '../model/queryKeys';
export function useAssetQueries(userId: string | undefined, appliedQuery: string, focusedAssetId: number | undefined, listView: boolean) {
  const assetQuery = useQuery({
    queryKey: assetKeys.search(userId, appliedQuery), enabled: Boolean(userId), staleTime: 30_000,
    queryFn: async ({ signal }) => validateResult(await api.read('/asset-queries', appliedQuery ? { q: appliedQuery } : {}, signal))
  });
  const previewQuery = useQuery<Asset>({ queryKey: assetKeys.detail(userId, focusedAssetId), enabled: Boolean(userId && focusedAssetId && !listView), queryFn: ({ signal }) => api.get<Asset>(`/assets/${focusedAssetId!}`, signal), staleTime: 0 });
  return { assetQuery, previewQuery };
}
