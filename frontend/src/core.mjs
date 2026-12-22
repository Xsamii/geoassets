/** API/state utilities for R0.1. FR-07/19/21/34/35, AC-24/26/41/46/47/48. */
export class ApiError extends Error {
  constructor(problem, status = 0) {
    super(problem.detail || problem.title || problem.code || 'Request failed');
    this.name = 'ApiError';
    this.problem = problem;
    this.status = status;
  }
}

export function operation(path, body, { method = 'POST', version, key = crypto.randomUUID() } = {}) {
  return Object.freeze({ path, method, key, version, payload: body === undefined ? undefined : JSON.stringify(body) });
}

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

export function latestResultGate() {
  let generation = 0;
  return {
    begin: () => ++generation,
    isCurrent: (candidate) => candidate === generation,
    invalidate: () => { generation += 1; }
  };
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

export function createApi(fetcher = fetch) {
  let csrf;
  const send = async (path, options = {}) => {
    let response;
    try {
      response = await fetcher('/api/v1' + path, { ...options, credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json', ...options.headers } });
    } catch (error) {
      if (error?.name === 'AbortError') throw error;
      throw new ApiError({ code: 'UNKNOWN_OUTCOME', title: 'Connection interrupted', operationStatus: 'unknown' });
    }
    let data;
    try { data = response.status === 204 ? undefined : await response.json(); }
    catch { throw new ApiError({ code: 'UNKNOWN_OUTCOME', title: 'Unreadable response', operationStatus: 'unknown' }, response.status); }
    if (!response.ok) throw new ApiError(data || { code: 'DEPENDENCY_UNAVAILABLE', operationStatus: 'unknown' }, response.status);
    return data;
  };
  const token = async () => {
    if (!csrf) {
      const value = await send('/auth/csrf');
      if (typeof value?.token !== 'string' || !value.token) throw new ApiError({ code: 'DEPENDENCY_UNAVAILABLE', title: 'Antiforgery unavailable', operationStatus: 'not_applied' });
      csrf = value.token;
    }
    return csrf;
  };
  return {
    get: (path, signal) => send(path, { signal }),
    read: async (path, body, signal) => {
      const queryId = path === '/asset-queries' ? crypto.randomUUID() : undefined;
      const value = await send(path, { method: 'POST', signal, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': await token(), ...(queryId ? { 'X-Query-ID': queryId } : {}) } });
      if (queryId && value?.queryId !== queryId) throw new ApiError({ code: 'INVALID_RESULT', title: 'Mismatched query result', operationStatus: 'not_applied' });
      return value;
    },
    mutate: async (op) => send(op.path, {
      method: op.method, body: op.payload,
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': await token(), 'Idempotency-Key': op.key, ...(op.version ? { 'If-Match': `"v${op.version}"` } : {}) }
    }),
    login: async (username, password) => {
      const user = await send('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }), headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': await token() } });
      csrf = undefined;
      return user;
    },
    reset: () => { csrf = undefined; }
  };
}
