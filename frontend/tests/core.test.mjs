import { test } from 'node:test';
import assert from 'node:assert/strict';
import { operation, createApi, ApiError } from '../src/shared/api/client.mjs';
import { validateResult, coordinateGroups } from '../src/features/assets/model/results.mjs';
import { latestResultGate } from '../src/shared/lib/latestResultGate.mjs';

const point = { type: 'Point', coordinates: [46.6753, 24.7136] };
const asset = (id) => ({ id, location: point });
test('AC-41 rejects a truncated set instead of displaying a misleading map count', () => {
  assert.throws(() => validateResult({ queryId: 'q', totalMatches: 2, items: [asset(1)] }), /Incomplete/);
  assert.throws(() => validateResult({ queryId: 'q', totalMatches: 2, items: [asset(1), asset(1)] }), /Invalid/);
  assert.equal(validateResult({ queryId: 'q', totalMatches: 2, items: [asset(1), asset(2)] }).items.length, 2);
});
test('AC-41 every colocated asset remains selectable', () => {
  const grouped = coordinateGroups([asset(7), asset(8), { id: 9, location: { type: 'Point', coordinates: [47, 25] } }]);
  assert.deepEqual(grouped.map(group => group.map(item => item.id)), [[7, 8], [9]]);
});
test('AC-41 invalid geographic tuples do not replace a valid displayed result', () => {
  assert.throws(() => validateResult({ queryId: 'q', totalMatches: 1, items: [{ id: 1, location: { type: 'Point', coordinates: [46, 95] } }] }), /Invalid/);
  assert.throws(() => validateResult({ queryId: 'q', totalMatches: 1, items: [{ id: 0, location: point }] }), /Invalid/);
});
test('AC-41 late detail and pre-logout response cannot replace a newer selection', () => {
  const gate = latestResultGate(); const first = gate.begin(); const second = gate.begin();
  assert.equal(gate.isCurrent(first), false); assert.equal(gate.isCurrent(second), true);
  gate.invalidate(); assert.equal(gate.isCurrent(second), false);
});
test('AC-28/41 queries send UUID identity, require exact echo, and do not use mutation keys', async () => {
  let queryCount = 0;
  const ids = [];
  const api = createApi(async (path, options) => {
    if (path.endsWith('/csrf')) return new Response(JSON.stringify({ token: 'csrf-query' }));
    assert.equal(path, '/api/v1/asset-queries');
    assert.equal(options.headers['Idempotency-Key'], undefined);
    assert.equal(options.headers['X-CSRF-Token'], 'csrf-query');
    const id = options.headers['X-Query-ID'];
    assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    ids.push(id);
    return new Response(JSON.stringify({ queryId: ++queryCount === 1 ? id : 'wrong-query', totalMatches: 0, items: [] }));
  });
  assert.equal((await api.read('/asset-queries', { q: 'Tree' })).queryId, ids[0]);
  await assert.rejects(api.read('/asset-queries', { q: 'Street' }), error => error.problem.code === 'INVALID_RESULT');
  assert.notEqual(ids[0], ids[1]);
});
test('AC-46/47 a retry preserves exact original payload and idempotency key', async () => {
  const requests = []; let attempt = 0;
  const api = createApi(async (path, options) => {
    requests.push({ path, options });
    if (path.endsWith('/csrf')) return new Response(JSON.stringify({ token: 'csrf-one' }));
    if (++attempt === 1) throw new TypeError('connection lost after commit');
    return new Response(JSON.stringify({ id: 42 }), { status: 201 });
  });
  const body = { name: 'original', location: point };
  const op = operation('/assets', body, { key: 'c5b024cf-8742-402d-b98e-88ffbdc20240' });
  body.name = 'changed after request';
  await assert.rejects(api.mutate(op), e => e instanceof ApiError && e.problem.operationStatus === 'unknown');
  assert.deepEqual(await api.mutate(op), { id: 42 });
  const saves = requests.filter(r => r.path.endsWith('/assets'));
  assert.equal(saves.length, 2);
  assert.equal(saves[0].options.body, saves[1].options.body);
  assert.equal(JSON.parse(saves[1].options.body).name, 'original');
  assert.equal(saves[1].options.headers['Idempotency-Key'], 'c5b024cf-8742-402d-b98e-88ffbdc20240');
  assert.equal(saves[1].options.credentials, 'same-origin');
  assert.equal(saves[1].options.headers['X-CSRF-Token'], 'csrf-one');
});
test('AC-48 category update sends the observed strong ETag and problem metadata', async () => {
  const api = createApi(async (path, options) => {
    if (path.endsWith('/csrf')) return new Response(JSON.stringify({ token: 't' }));
    assert.equal(options.headers['If-Match'], '"v7"');
    return new Response(JSON.stringify({ code: 'STALE_VERSION', latestVersion: 8, operationStatus: 'not_applied' }), { status: 412 });
  });
  await assert.rejects(api.mutate(operation('/categories/4', { nameAr: 'شجر', nameEn: 'Trees' }, { method: 'PUT', version: 7 })), e => e.status === 412 && e.problem.latestVersion === 8);
});
