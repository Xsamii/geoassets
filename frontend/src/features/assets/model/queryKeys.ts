export const assetKeys = {
  search: (userId: string | undefined, query: string) => ['asset-search', userId, query] as const,
  detail: (userId: string | undefined, id: number | undefined) => ['asset-detail', userId, id] as const
};
