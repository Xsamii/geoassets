import { ApiError } from '../../../shared/api/client.mjs';

export function validateResult(result) {
  if (!result || !Array.isArray(result.items) || result.totalMatches !== result.items.length || typeof result.queryId !== 'string') {
    throw new ApiError({ code: 'INVALID_RESULT', title: 'Incomplete asset result', operationStatus: 'not_applied' });
  }
  const ids = new Set();
  for (const asset of result.items) {
    const xy = asset.location?.coordinates;
    if (!Number.isSafeInteger(asset.id) || asset.id < 1 || ids.has(asset.id) || asset.location?.type !== 'Point' || !Array.isArray(xy) || xy.length !== 2 || !xy.every(Number.isFinite) || Math.abs(xy[0]) > 180 || Math.abs(xy[1]) > 90) {
      throw new ApiError({ code: 'INVALID_RESULT', title: 'Invalid asset result', operationStatus: 'not_applied' });
    }
    ids.add(asset.id);
  }
  return result;
}

export function coordinateGroups(items) {
  const groups = new Map();
  for (const item of items) {
    const key = item.location.coordinates.join(',');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return [...groups.values()];
}

