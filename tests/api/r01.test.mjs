import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { ApiClient, assertProblem, pointDueNorth } from './client.mjs';

const env = process.env;
const required = ['GEOASSETS_API_URL', 'GEOASSETS_TEST_ADMIN_USERNAME', 'GEOASSETS_TEST_ADMIN_PASSWORD', 'GEOASSETS_TEST_VIEWER_USERNAME', 'GEOASSETS_TEST_VIEWER_PASSWORD'];
const missing = required.filter(key => !env[key]);
const notRun = missing.length ? `NOT RUN: missing ${missing.join(', ')}` :
  env.GEOASSETS_TEST_DATABASE_ISOLATED !== 'YES' ? 'NOT RUN: explicitly acknowledge an isolated synthetic test database' : false;
const run = (name, fn) => test(name, { skip: notRun, concurrency: false }, fn);
const anchor = [46.6753, 24.7136];
const suffix = randomUUID().slice(0, 8);
const point = coordinates => ({ type: 'Point', coordinates });
const mutation = () => ({ 'Idempotency-Key': randomUUID() });
let fixtures;

async function context() {
  fixtures ??= (async () => {
    const target = new URL(env.GEOASSETS_API_URL);
    assert.equal(target.protocol, 'https:', 'Secure-cookie tests require HTTPS with a trusted development certificate');
    assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(target.hostname), 'Integration tests are limited to a local isolated instance');
    const admin = new ApiClient(target);
    const viewer = new ApiClient(target);
    const adminLogin = await admin.login(env.GEOASSETS_TEST_ADMIN_USERNAME, env.GEOASSETS_TEST_ADMIN_PASSWORD);
    await viewer.login(env.GEOASSETS_TEST_VIEWER_USERNAME, env.GEOASSETS_TEST_VIEWER_PASSWORD);
    assert.equal(adminLogin.json.role, 'administrator');
    const categoryResult = await admin.request('/api/v1/categories', { method: 'POST', headers: mutation(), body: { nameAr: `اختبار ${suffix}`, nameEn: `QA ${suffix}` } });
    assert.equal(categoryResult.status, 201);
    return { admin, viewer, adminLogin, category: categoryResult.json };
  })();
  return fixtures;
}

const draft = categoryId => ({ name: `شَـجَرَة QA ${suffix}`, categoryId, condition: 'good', location: point(anchor), notes: '', photoAction: 'keep' });
async function query(client, q = '') {
  const queryId = randomUUID();
  const result = await client.request('/api/v1/asset-queries', { method: 'POST', headers: { 'X-Query-ID': queryId }, body: { q } });
  assert.equal(result.status, 200);
  assert.equal(result.json.queryId, queryId);
  assert.equal(result.json.totalMatches, result.json.items.length);
  assert.equal(new Set(result.json.items.map(item => item.id)).size, result.json.items.length);
  return result.json.items;
}
let created;
let createKey;

run('TC-09/AC-09: anonymous protected requests return JSON 401, never the SPA', async () => {
  const { admin } = await context();
  const anonymous = new ApiClient(admin.baseUrl);
  for (const route of ['/api/v1/auth/session', '/api/v1/categories', '/api/v1/assets/1']) {
    assertProblem(await anonymous.request(route), 401, 'AUTHENTICATION_REQUIRED');
  }
});

run('TC-01/AC-01: username matching is case insensitive and sessions have live role', async () => {
  const { admin } = await context();
  const alternate = new ApiClient(admin.baseUrl);
  await alternate.login(env.GEOASSETS_TEST_ADMIN_USERNAME.toUpperCase(), env.GEOASSETS_TEST_ADMIN_PASSWORD);
  const result = await alternate.request('/api/v1/auth/session');
  assert.equal(result.status, 200);
  assert.equal(result.json.role, 'administrator');
  assert.equal(result.json.isActive, true);
});

run('TC-01/AC-01: wrong password is rejected without password disclosure', async () => {
  const { admin } = await context();
  const anonymous = new ApiClient(admin.baseUrl);
  await anonymous.refreshCsrf();
  const wrongPassword = `Wrong-${randomUUID()}`;
  const result = await anonymous.request('/api/v1/auth/login', { method: 'POST', body: { username: env.GEOASSETS_TEST_ADMIN_USERNAME, password: wrongPassword } });
  assertProblem(result, 401, 'INVALID_CREDENTIALS');
  assert.ok(!JSON.stringify(result.json).includes(wrongPassword));
});

run('TC-09/AC-09: viewer direct category and asset writes are forbidden', async () => {
  const { viewer, category } = await context();
  assertProblem(await viewer.request('/api/v1/categories', { method: 'POST', headers: mutation(), body: { nameAr: 'مرفوض', nameEn: 'Forbidden' } }), 403, 'FORBIDDEN');
  assertProblem(await viewer.request('/api/v1/assets', { method: 'POST', headers: mutation(), body: draft(category.id) }), 403, 'FORBIDDEN');
  assertProblem(await viewer.request('/api/v1/nearby-preview', { method: 'POST', body: { categoryId: category.id, location: point(anchor) } }), 403, 'FORBIDDEN');
});

run('TC-54/AC-54: auth cookie is Secure, HttpOnly and host scoped', async () => {
  const { adminLogin } = await context();
  const session = adminLogin.setCookies.find(cookie => cookie.startsWith('__Host-GeoAssets='));
  assert.ok(session, 'Contracted session cookie must be issued');
  assert.match(session, /;\s*Secure(?:;|$)/i);
  assert.match(session, /;\s*HttpOnly(?:;|$)/i);
  assert.match(session, /;\s*Path=\/(?:;|$)/i);
  assert.doesNotMatch(session, /;\s*Domain=/i);
});

run('TC-54/AC-54: authenticated mutation without CSRF cannot write', async () => {
  const { admin } = await context();
  const result = await admin.request('/api/v1/categories', { method: 'POST', csrf: false, headers: mutation(), body: { nameAr: 'مرفوض', nameEn: 'No CSRF' } });
  assert.ok([400, 403].includes(result.status), 'CSRF must reject the request');
});

run('TC-20/AC-20: category names are trimmed and bilingual fields retained', async () => {
  const { admin } = await context();
  const result = await admin.request('/api/v1/categories', { method: 'POST', headers: mutation(), body: { nameAr: `  فئة ${suffix}  `, nameEn: `  Trim ${suffix}  ` } });
  assert.equal(result.status, 201);
  assert.equal(result.json.nameAr, `فئة ${suffix}`);
  assert.equal(result.json.nameEn, `Trim ${suffix}`);
  assert.match(result.headers.get('etag'), /^"v[1-9][0-9]*"$/);
});

run('TC-56/AC-56: blank and 51-scalar category names are invalid', async () => {
  const { admin } = await context();
  for (const nameAr of [' ', 'أ'.repeat(51), '😀'.repeat(51)]) {
    assertProblem(await admin.request('/api/v1/categories', { method: 'POST', headers: mutation(), body: { nameAr, nameEn: `Invalid ${randomUUID()}` } }), 422, 'INVALID_INPUT');
  }
});

run('TC-20/AC-20: duplicate category name rejected by real persistence', async () => {
  const { admin, category } = await context();
  assertProblem(await admin.request('/api/v1/categories', { method: 'POST', headers: mutation(), body: { nameAr: category.nameAr, nameEn: `Different ${suffix}` } }), 409, 'CATEGORY_NAME_EXISTS');
});

run('TC-48/AC-48: stale category ETag cannot overwrite a newer edit', async () => {
  const { admin, category } = await context();
  const result = await admin.request(`/api/v1/categories/${category.id}`, { method: 'PUT', headers: { ...mutation(), 'If-Match': `"v${category.version}"` }, body: { nameAr: category.nameAr, nameEn: `Updated ${suffix}` } });
  assert.equal(result.status, 200);
  assertProblem(await admin.request(`/api/v1/categories/${category.id}`, { method: 'PUT', headers: { ...mutation(), 'If-Match': `"v${category.version}"` }, body: { nameAr: 'تعديل قديم', nameEn: `Stale ${suffix}` } }), 412, 'STALE_VERSION');
});

run('TC-10/AC-10: register no-photo point asset and receive immutable server metadata', async () => {
  const { admin, category } = await context();
  createKey = randomUUID();
  const result = await admin.request('/api/v1/assets', { method: 'POST', headers: { 'Idempotency-Key': createKey }, body: draft(category.id) });
  assert.equal(result.status, 201);
  created = result.json;
  assert.ok(Number.isSafeInteger(created.id) && created.id > 0);
  assert.ok(created.assetNumber.length > 0);
  assert.ok(Number.isFinite(Date.parse(created.registeredAt)));
  assert.equal(created.hasPhoto, false);
  assert.deepEqual(created.location, point(anchor));
  assert.equal(created.notes, '');
});

run('TC-47/AC-47: repeated and concurrent same-key registrations never create another asset', async () => {
  const { admin, category } = await context();
  assert.ok(created, 'Registration prerequisite must succeed');
  const responses = await Promise.all([0, 1].map(() => admin.request('/api/v1/assets', { method: 'POST', headers: { 'Idempotency-Key': createKey }, body: draft(category.id) })));
  for (const result of responses) {
    assert.equal(result.status, 201);
    assert.equal(result.json.id, created.id);
    assert.equal(result.headers.get('idempotent-replayed'), 'true');
  }
  const matches = await query(admin, created.assetNumber);
  assert.deepEqual(matches.map(item => item.id), [created.id]);
});

run('TC-48/AC-48: same operation key with changed business payload is rejected', async () => {
  const { admin, category } = await context();
  assert.ok(createKey);
  assertProblem(await admin.request('/api/v1/assets', { method: 'POST', headers: { 'Idempotency-Key': createKey }, body: { ...draft(category.id), name: 'Changed payload' } }), 409, 'IDEMPOTENCY_KEY_REUSED');
});

run('TC-46/AC-46: durable operation lookup distinguishes committed from unknown', async () => {
  const { admin } = await context();
  assert.ok(createKey);
  const known = await admin.request(`/api/v1/operations/${createKey}`);
  assert.equal(known.status, 200);
  assert.equal(known.json.status, 'committed');
  assert.equal(known.json.resourceId, String(created.id));
  const unknown = await admin.request(`/api/v1/operations/${randomUUID()}`);
  assert.equal(unknown.status, 202);
  assert.equal(unknown.json.status, 'unknown');
});

run('TC-11/AC-11: client cannot assign server number/date or unknown writable fields', async () => {
  const { admin, category } = await context();
  for (const injected of [{ assetNumber: 'FORGED' }, { registeredAt: '2000-01-01T00:00:00Z' }, { isDeleted: true }]) {
    const result = await admin.request('/api/v1/assets', { method: 'POST', headers: mutation(), body: { ...draft(category.id), ...injected } });
    assert.ok([400, 422].includes(result.status), 'Unknown members must be rejected; the contract permits binding or validation errors');
    assertProblem(result, result.status, 'INVALID_INPUT');
  }
});

run('TC-29/AC-29: outside Saudi reference boundary is rejected without tolerance', async () => {
  const { admin, category } = await context();
  assertProblem(await admin.request('/api/v1/assets', { method: 'POST', headers: mutation(), body: { ...draft(category.id), location: point([31.2357, 30.0444]) } }), 422, 'OUTSIDE_SAUDI_BOUNDARY');
});

run('TC-30/AC-30: independently generated 9.9m included and 10.1m excluded', async () => {
  const { admin, category } = await context();
  assert.ok(created);
  for (const [metres, included] of [[9.9, true], [10.1, false]]) {
    const result = await admin.request('/api/v1/nearby-preview', { method: 'POST', body: { categoryId: category.id, location: point(pointDueNorth(anchor, metres)) } });
    assert.equal(result.status, 200);
    assert.equal(result.json.candidates.some(candidate => candidate.id === created.id), included, `${metres}m boundary side`);
  }
});

run('TC-30/AC-30: exact 10m inclusive boundary with separately reviewed fixture', async t => {
  if (!env.GEOASSETS_EXACT_10M_FIXTURE) return t.skip('NOT RUN: independently reviewed exact-10m fixture required; 9.9/10.1m does not complete AC-30');
  const fixture = JSON.parse(await readFile(env.GEOASSETS_EXACT_10M_FIXTURE, 'utf8'));
  assert.equal(fixture.expectedMetres, 10);
  assert.ok(fixture.provenance && fixture.origin && fixture.target);
  const { admin } = await context();
  const categoryResult = await admin.request('/api/v1/categories', { method: 'POST', headers: mutation(), body: { nameAr: `عشرة ${suffix}`, nameEn: `Ten ${suffix}` } });
  assert.equal(categoryResult.status, 201);
  const result = await admin.request('/api/v1/assets', { method: 'POST', headers: mutation(), body: { ...draft(categoryResult.json.id), location: point(fixture.origin) } });
  assert.equal(result.status, 201);
  const nearby = await admin.request('/api/v1/nearby-preview', { method: 'POST', body: { categoryId: categoryResult.json.id, location: point(fixture.target) } });
  assert.equal(nearby.status, 200);
  assert.ok(nearby.json.candidates.some(candidate => candidate.id === result.json.id));
});

run('TC-31/AC-31: nearby preview excludes another category at identical coordinates', async () => {
  const { admin } = await context();
  const other = await admin.request('/api/v1/categories', { method: 'POST', headers: mutation(), body: { nameAr: `آخر ${suffix}`, nameEn: `Other ${suffix}` } });
  assert.equal(other.status, 201);
  const nearby = await admin.request('/api/v1/nearby-preview', { method: 'POST', body: { categoryId: other.json.id, location: point(anchor) } });
  assert.equal(nearby.status, 200);
  assert.deepEqual(nearby.json.candidates, []);
});

run('TC-33/AC-33: co-located intended asset requires explicit warning continuation', async () => {
  const { admin, category } = await context();
  const key = randomUUID();
  const body = { ...draft(category.id), name: `Second ${suffix}`, condition: 'out_of_service' };
  const warned = await admin.request('/api/v1/assets', { method: 'POST', headers: { 'Idempotency-Key': key }, body });
  assertProblem(warned, 409, 'NEARBY_CONFIRMATION_REQUIRED');
  assert.ok(warned.json.nearby.candidates.some(candidate => candidate.id === created.id));
  const confirmation = warned.json.nearby.confirmationToken;
  assert.equal(typeof confirmation, 'string');
  const saved = await admin.request('/api/v1/assets', { method: 'POST', headers: { 'Idempotency-Key': key }, body: { ...body, nearbyConfirmation: confirmation } });
  assert.equal(saved.status, 201);
  assert.notEqual(saved.json.id, created.id);
  const nearby = await admin.request('/api/v1/nearby-preview', { method: 'POST', body: { categoryId: category.id, location: point(anchor) } });
  assert.equal(nearby.status, 200);
  assert.ok(nearby.json.candidates.some(candidate => candidate.id === saved.json.id), 'out_of_service is nondeleted and must participate');
});

run('TC-24/25/26/28: full list/map query preserves source text and normalized search', async () => {
  const { admin } = await context();
  assert.ok(created);
  for (const q of ['شجره', 'شجرة', 'شَـجَرَة', `qa ${suffix}`, `QA ${suffix}`, created.assetNumber]) {
    const matches = await query(admin, q);
    assert.ok(matches.some(item => item.id === created.id), `Expected source asset in query ${q}`);
    assert.ok(matches.every(item => !('notes' in item) && !('hasPhoto' in item)), 'Complete minimal tuples must omit detail fields');
  }
  const detail = await admin.request(`/api/v1/assets/${created.id}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.json.name, draft(created.categoryId).name);
});

run('TC-24/AC-24: literal SQL wildcard text does not match every asset', async () => {
  const { admin } = await context();
  for (const q of ['%', '_', `no-match-${randomUUID()}`]) {
    const matches = await query(admin, q);
    assert.ok(!matches.some(item => item.id === created.id));
  }
});

run('TC-09/AC-09: logout revokes the current server session', async () => {
  const { admin } = await context();
  const disposable = new ApiClient(admin.baseUrl);
  await disposable.login(env.GEOASSETS_TEST_VIEWER_USERNAME, env.GEOASSETS_TEST_VIEWER_PASSWORD);
  const result = await disposable.request('/api/v1/auth/logout', { method: 'POST', headers: mutation() });
  assert.equal(result.status, 204);
  assertProblem(await disposable.request('/api/v1/auth/session'), 401, 'AUTHENTICATION_REQUIRED');
});
