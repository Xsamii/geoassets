import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
function sources(directory, extensions) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (['node_modules', 'bin', 'obj', 'dist'].includes(entry.name)) return [];
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? sources(path, extensions) : extensions.some(ext => entry.name.endsWith(ext)) ? [path] : [];
  });
}
const frontend = resolve(root, 'frontend/src');
const backend = resolve(root, 'backend/GeoAssets.Api');

test('Shared map and backend geospatial infrastructure stay independent of asset business models', () => {
  for (const file of sources(resolve(frontend, 'shared/map'), ['.ts', '.tsx', '.mjs', '.mts', '.css'])) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /\b(?:AssetSummary|AssetWrite|categoryId|mappedAssets|conditionLabel)\b|types\/domain/, file);
  }
  for (const file of sources(resolve(frontend, 'features'), ['.ts', '.tsx', '.mjs'])) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /from\s+['"]leaflet['"]/, `${file}: map engine belongs in shared/map`);
  }
  for (const file of sources(resolve(backend, 'Infrastructure/Geospatial'), ['.cs'])) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /GeoAssets\.Features\b/, file);
  }
});

// Dependency direction is observable source structure, not a replacement for runtime tests.
test('Frontend shared is independent of features/app, features never depend on app', () => {
  for (const file of sources(frontend, ['.ts', '.tsx', '.mjs', '.mts', '.css'])) {
    const owner = relative(frontend, file).replaceAll('\\', '/').split('/')[0];
    const text = readFileSync(file, 'utf8');
    for (const [, specifier] of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*|@import\s*)['"]([^'"]+)['"]/g)) {
      if (!specifier.startsWith('.')) continue;
      const target = relative(frontend, resolve(dirname(file), specifier)).replaceAll('\\', '/');
      if (owner === 'shared') assert.doesNotMatch(target, /^(?:app|features)\//, `${file} imports ${specifier}`);
      if (owner === 'features') assert.doesNotMatch(target, /^app\//, `${file} imports ${specifier}`);
      if (owner === 'app' && target.startsWith('features/')) {
        assert.match(target, /^features\/[^/]+(?:\/index(?:\.ts)?)?$/, `${file} must use the feature entrypoint: ${specifier}`);
      }
      if (owner === 'features' && target.startsWith('features/')) {
        const ownFeature = relative(frontend, file).replaceAll('\\', '/').split('/')[1];
        const targetFeature = target.split('/')[1];
        if (ownFeature !== targetFeature) assert.match(target, /^features\/[^/]+(?:\/index(?:\.ts)?)?$/, `${file} reaches another feature's internals: ${specifier}`);
      }
    }
  }
});

test('Backend Shared has no feature, infrastructure or hosting dependencies', () => {
  for (const file of sources(resolve(backend, 'Shared'), ['.cs'])) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /GeoAssets\.(?:Features|Infrastructure|Hosting)\b/, file);
  }
  // Global imports must not silently introduce feature dependencies into every file.
  for (const file of sources(backend, ['.cs'])) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /global\s+using\s+GeoAssets\.(?:Features|Infrastructure|Hosting)\b/, file);
  }
});

test('Backend features do not reference application hosting or other feature implementations', () => {
  const allowed = new Set([
    'Assets:Auth.ActorAccess',
    'Categories:Auth.ActorAccess',
    'Operations:Auth.ActorAccess',
    'Assets:Auth', // AppUser contract.
    'Operations:Auth', // AppUser contract.
  ]);
  for (const file of sources(resolve(backend, 'Features'), ['.cs'])) {
    const owner = relative(resolve(backend, 'Features'), file).split(/[\\/]/)[0];
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /GeoAssets\.Hosting\b/, file);
    for (const [, other, member] of text.matchAll(/using\s+(?:static\s+)?GeoAssets\.Features\.(\w+)(?:\.(\w+))?\s*;/g)) {
      if (owner !== other) assert.ok(allowed.has(`${owner}:${other}${member ? '.' + member : ''}`), `${file}: unreviewed dependency on ${other}.${member ?? '*'}`);
    }
  }
});

test('Extracted backend endpoint declarations retain the existing public route surface', () => {
  const expected = [
    'Get /health/live', 'Get /health/ready',
    'Get /api/v1/auth/csrf', 'Post /api/v1/auth/login', 'Get /api/v1/auth/session', 'Post /api/v1/auth/logout',
    'Get /api/v1/categories', 'Get /api/v1/categories/{id:long}', 'Post /api/v1/categories', 'Put /api/v1/categories/{id:long}',
    'Get /api/v1/assets/{id:long}', 'Post /api/v1/assets', 'Post /api/v1/nearby-preview', 'Post /api/v1/asset-queries',
    'Get /api/v1/operations/{key:guid}',
  ];
  const actual = sources(backend, ['.cs']).flatMap(file => [...readFileSync(file, 'utf8').matchAll(/\bapp\.Map(Get|Post|Put|Delete|Patch)\(\s*"([^"]+)"/g)].map(([, method, path]) => `${method} ${path}`));
  assert.deepEqual(actual.sort(), expected.sort());
  const program = readFileSync(resolve(backend, 'Program.cs'), 'utf8');
  for (const name of ['Health', 'Auth', 'Category', 'Asset', 'Operation']) assert.match(program, new RegExp(`${name}Endpoints\\.Map\\(app\\)`));
});
