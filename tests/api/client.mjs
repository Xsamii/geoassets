import assert from 'node:assert/strict';

/** Real HTTP client for isolated integration tests; never mocks an API or database. */
export class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = new URL(baseUrl);
    this.cookies = new Map();
    this.csrf = null;
  }

  async request(path, { method = 'GET', body, headers = {}, csrf = true } = {}) {
    const url = new URL(path, this.baseUrl);
    assert.equal(url.origin, this.baseUrl.origin, 'Never forward test credentials to another origin');
    const cookie = [...this.cookies].map(([key, value]) => `${key}=${value}`).join('; ');
    const response = await fetch(url, {
      method,
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(cookie ? { Cookie: cookie } : {}),
        ...(csrf && this.csrf ? { 'X-CSRF-Token': this.csrf } : {}),
        ...headers,
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const setCookies = response.headers.getSetCookie();
    for (const setCookie of setCookies) {
      const [pair] = setCookie.split(';');
      const split = pair.indexOf('=');
      this.cookies.set(pair.slice(0, split), pair.slice(split + 1));
    }
    const text = await response.text();
    let json;
    try { json = text ? JSON.parse(text) : null; } catch { json = null; }
    return { status: response.status, headers: response.headers, json, setCookies };
  }

  async refreshCsrf() {
    const result = await this.request('/api/v1/auth/csrf');
    assert.equal(result.status, 200, 'CSRF issuance must succeed');
    assert.equal(typeof result.json?.token, 'string');
    assert.ok(result.json.token.length > 0);
    this.csrf = result.json.token;
  }

  async login(username, password) {
    await this.refreshCsrf();
    const response = await this.request('/api/v1/auth/login', { method: 'POST', body: { username, password } });
    assert.equal(response.status, 200, 'Synthetic test identity must authenticate (credentials omitted)');
    await this.refreshCsrf();
    return response;
  }
}

export function assertProblem(result, status, code) {
  assert.equal(result.status, status);
  assert.match(result.headers.get('content-type') ?? '', /application\/problem\+json/);
  assert.equal(result.json?.status, status);
  if (code) assert.equal(result.json?.code, code);
  for (const field of ['type', 'title', 'traceId', 'operationStatus']) {
    assert.equal(typeof result.json?.[field], 'string', `Problem.${field} required`);
  }
}

/** Independently integrate WGS84 meridional arc; do not reuse application distance helpers. */
export function pointDueNorth([longitude, latitude], metres) {
  const a = 6378137;
  const f = 1 / 298.257223563;
  const eccentricitySquared = f * (2 - f);
  const radians = latitude * Math.PI / 180;
  const radius = phi => a * (1 - eccentricitySquared) / (1 - eccentricitySquared * Math.sin(phi) ** 2) ** 1.5;
  const arc = delta => {
    const steps = 64;
    const h = delta / steps;
    let sum = radius(radians) + radius(radians + delta);
    for (let i = 1; i < steps; i++) sum += (i % 2 ? 4 : 2) * radius(radians + i * h);
    return h * sum / 3;
  };
  let lower = 0;
  let upper = metres / 6_000_000;
  for (let i = 0; i < 64; i++) {
    const middle = (lower + upper) / 2;
    if (arc(middle) < metres) lower = middle;
    else upper = middle;
  }
  return [longitude, latitude + (lower + upper) / 2 * 180 / Math.PI];
}
