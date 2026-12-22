// Supplemental numerical boundary investigation; never full AC-30 acceptance.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { ApiClient } from '../tests/api/client.mjs';
const env = process.env;
if (env.GEOASSETS_TEST_DATABASE_ISOLATED !== 'YES') throw Error('Explicit isolated QA acknowledgement required');
const url = new URL(env.GEOASSETS_API_URL);
if (url.protocol !== 'https:' || !['localhost', '127.0.0.1'].includes(url.hostname)) throw Error('Trusted HTTPS loopback required');
const modulePath = path.resolve(env.GEOASSETS_GEODESIC_MODULE);
const require = createRequire(import.meta.url);
const g = require(modulePath);
if (JSON.parse(fs.readFileSync(path.join(modulePath, 'package.json'))).version !== '2.2.0') throw Error('Reviewed GeographicLib2.2.0 required');
const origin = [46.6753, 24.7136];
const direct = g.Geodesic.WGS84.Direct(origin[1], origin[0], 0, 10);
const target = [direct.lon2, direct.lat2];
const bits = new DataView(new ArrayBuffer(8));
bits.setFloat64(0, target[1]); bits.setBigUint64(0, bits.getBigUint64(0) - 1n);
const inside = [target[0], bits.getFloat64(0)];
const client = new ApiClient(url);
await client.login(env.GEOASSETS_TEST_ADMIN_USERNAME, env.GEOASSETS_TEST_ADMIN_PASSWORD);
const suffix = randomUUID().slice(0, 8);
const mutation = () => ({ 'Idempotency-Key': randomUUID() });
const category = await client.request('/api/v1/categories', { method: 'POST', headers: mutation(), body: { nameAr: `حد ${suffix}`, nameEn: `Boundary ${suffix}` } });
if (category.status !== 201) throw Error('Synthetic category setup failed');
const asset = await client.request('/api/v1/assets', { method: 'POST', headers: mutation(), body: { name: `Numeric boundary ${suffix}`, categoryId: category.json.id, condition: 'good', notes: 'Synthetic QA', photoAction: 'keep', location: { type: 'Point', coordinates: origin } } });
if (asset.status !== 201) throw Error('Synthetic asset setup failed');
const results = [];
for (const [name, coordinates] of [['direct10mRounded', target], ['oneRepresentableLatitudeBelow', inside]]) {
  const metres = g.Geodesic.WGS84.Inverse(origin[1], origin[0], coordinates[1], coordinates[0]).s12;
  const response = await client.request('/api/v1/nearby-preview', { method: 'POST', body: { categoryId: category.json.id, location: { type: 'Point', coordinates } } });
  if (response.status !== 200) throw Error('Real nearby preview failed');
  const included = response.json.candidates.some(a => a.id === asset.json.id);
  results.push({ name, coordinates, independentMetres: metres, expectedIncluded: metres <= 10, included, passed: included === (metres <= 10) });
}
console.log(JSON.stringify({ origin, results, scope: 'Numerical inside/outside probe only; exact equality/full AC30 not proved' }, null, 2));
if (results.some(r => !r.passed)) process.exitCode = 1;
