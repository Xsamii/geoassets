import { readFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { test, expect } from '@playwright/test';
import { env, requireFixture, isolateNetwork, signIn, waitUsableMap, search } from './helpers.mjs';

for (const size of [10000, 50000]) {
  test(`Scoped local-tile page/search latency with independently seeded ${size} assets`, async ({ page }, info) => {
    const manifestPath = env[`GEOASSETS_PERF_${size}_MANIFEST`];
    test.skip(!manifestPath, `NOT RUN: independently provisioned/reviewed ${size}-asset fixture manifest required`);
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    const url = requireFixture(env[`GEOASSETS_PERF_${size}_URL`]);
    expect(manifest.origin).toBe(url.origin);
    expect(manifest.assetCount).toBe(size);
    expect(manifest.accountCount).toBe(size === 10000 ? 50 : 250);
    expect(manifest.seedScriptSha256).toMatch(/^[a-f0-9]{64}$/i);
    expect(typeof manifest.datasetId).toBe('string');
    expect(typeof manifest.search.query).toBe('string');
    expect(Number.isSafeInteger(manifest.search.expectedMatches)).toBe(true);
    const external = await isolateNetwork(page, url.origin);
    await signIn(page, url);
    const samples = [];
    for (let iteration = 0; iteration < 5; iteration++) {
      const queryResponse = page.waitForResponse(response => response.url().endsWith('/api/v1/asset-queries') && response.request().method() === 'POST');
      const pageStart = performance.now();
      await page.goto(new URL('/assets', url).href, { waitUntil: 'domcontentloaded' });
      const received = await queryResponse;
      expect(received.status()).toBe(200);
      const data = await received.json();
      expect(data.totalMatches).toBe(size);
      expect(data.items.length).toBe(size);
      await expect(page.locator('.asset-list > li')).toHaveCount(size);
      await expect(page.locator('.results')).toHaveAttribute('aria-busy', 'false');
      await waitUsableMap(page);
      const pageMs = performance.now() - pageStart;
      const searchStart = performance.now();
      const filtered = await search(page, manifest.search.query);
      expect(filtered.totalMatches).toBe(manifest.search.expectedMatches);
      await waitUsableMap(page);
      const searchMs = performance.now() - searchStart;
      samples.push({ iteration, pageMs, searchMs, completeAssetCount: size, filteredCount: filtered.totalMatches });
    }
    expect(external, 'Never load-test public OSM or external providers').toEqual([]);
    const percentile95 = values => [...values].sort((a, b) => a - b)[Math.ceil(values.length * .95) - 1];
    const result = {
      scope: 'SINGLE-BROWSER DIAGNOSTIC WITH LOCAL DETERMINISTIC TEST TILES; NOT REAL-PROVIDER OR APPROVED CONCURRENT-LOAD ACCEPTANCE',
      datasetId: manifest.datasetId, seedScriptSha256: manifest.seedScriptSha256,
      assetCount: size, accountCountDeclaredByFixture: manifest.accountCount,
      accountCountIndependentlyQueriedByThisTest: false,
      activeBrowserSessions: 1, browserProject: info.project.name,
      p95PageMs: percentile95(samples.map(sample => sample.pageMs)),
      p95SearchMs: percentile95(samples.map(sample => sample.searchMs)), samples,
    };
    await info.attach(`latency-${size}`, { body: Buffer.from(JSON.stringify(result, null, 2)), contentType: 'application/json' });
    // Growth performance is measured/documented; do not transfer baseline deadlines automatically.
    if (size === 10000) {
      expect(result.p95PageMs, 'Local-tile diagnostic; real-provider/concurrent target still unverified').toBeLessThanOrEqual(3000);
      expect(result.p95SearchMs, 'Local-tile diagnostic; real-provider/concurrent target still unverified').toBeLessThanOrEqual(2000);
    }
  });
}
