import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { ApiClient } from './api/client.mjs';

// Harness verification only. This small local HTTP fixture is deliberately not GeoAssets.
// These passes cannot establish application API, database, auth or TLS acceptance.
const server = createServer((request, response) => {
  if (request.url === '/redirect') {
    response.writeHead(302, { Location: '/echo' });
    response.end();
    return;
  }
  if (request.url === '/api/v1/auth/csrf') {
    response.writeHead(200, { 'Content-Type': 'application/json', 'Set-Cookie': ['HarnessCookie=opaque; Path=/; HttpOnly', 'HarnessSecond=two; Path=/'] });
    response.end(JSON.stringify({ token: 'harness-csrf' }));
    return;
  }
  let body = '';
  request.on('data', chunk => { body += chunk; });
  request.on('end', () => {
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ cookie: request.headers.cookie ?? null, csrf: request.headers['x-csrf-token'] ?? null, body: body ? JSON.parse(body) : null }));
  });
});
let base;
before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
});

test('Harness only: preserve multiple response cookies and send acquired CSRF header', async () => {
  const client = new ApiClient(base);
  await client.refreshCsrf();
  const result = await client.request('/echo', { method: 'POST', body: { sample: 'عربي' } });
  assert.equal(result.status, 200);
  assert.equal(result.json.cookie, 'HarnessCookie=opaque; HarnessSecond=two');
  assert.equal(result.json.csrf, 'harness-csrf');
  assert.deepEqual(result.json.body, { sample: 'عربي' });
});

test('Harness only: explicit missing-CSRF negative case omits the token', async () => {
  const client = new ApiClient(base);
  await client.refreshCsrf();
  const result = await client.request('/echo', { method: 'POST', csrf: false, body: {} });
  assert.equal(result.json.csrf, null);
  assert.equal(result.json.cookie, 'HarnessCookie=opaque; HarnessSecond=two');
});

test('Harness only: refuse different-origin URLs before forwarding cookies', async () => {
  const client = new ApiClient(base);
  client.cookies.set('HarnessSecret', 'do-not-forward');
  await assert.rejects(client.request('https://example.invalid/elsewhere'), /Never forward test credentials/);
});

test('Harness only: do not follow redirects while authenticated', async () => {
  const client = new ApiClient(base);
  client.cookies.set('HarnessSecret', 'do-not-forward');
  await assert.rejects(client.request('/redirect'), /fetch failed/);
});
