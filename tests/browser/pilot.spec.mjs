import { randomUUID } from 'node:crypto';
import { test, expect } from '@playwright/test';
import { requireFixture, isolateNetwork, signIn, createCategory, fillAsset, waitUsableMap, search } from './helpers.mjs';

async function expectZoom(page, level) {
  await page.getByRole('button', { name: 'Map center (lat, lon)', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Map center (lat, lon)', exact: true });
  await expect(panel.getByText(`Zoom level: ${level}`, { exact: true })).toBeVisible();
  await panel.getByRole('button', { name: 'Close', exact: true }).click();
}
async function readMapCenter(page) {
  await page.getByRole('button', { name: 'Map center (lat, lon)', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Map center (lat, lon)', exact: true });
  const center = await panel.locator('p[dir="ltr"]').innerText();
  await panel.getByRole('button', { name: 'Close', exact: true }).click();
  return center;
}
async function chooseBasemap(page, name) {
  await page.getByRole('button', { name: 'Basemap', exact: true }).click();
  await page.getByRole('region', { name: 'Basemap', exact: true }).getByRole('button', { name, exact: true }).click();
}

test('R0.1 real signin/category/register/search/list-map/details/RTL journey', async ({ page }, info) => {
  const url = requireFixture();
  const external = await isolateNetwork(page, url.origin);
  await signIn(page, url);
  const suffix = randomUUID().slice(0, 8);
  const category = await createCategory(page, suffix);
  const name = `Browser شَـجَرَة ${suffix}`;
  const dialog = await fillAsset(page, category, name);
  const saved = page.waitForResponse(response => response.url().endsWith('/api/v1/assets') && response.request().method() === 'POST');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  const created = await saved;
  expect(created.status()).toBe(201);
  const asset = await created.json();
  await expect(dialog).toBeHidden();
  for (const q of [name, asset.assetNumber]) {
    const data = await search(page, q);
    expect(data.items.some(item => item.id === asset.id)).toBe(true);
    await waitUsableMap(page);
    // With this unique query there is one real asset and one real visible marker.
    expect(data.totalMatches).toBe(1);
    await expect(page.locator('.leaflet-overlay-pane path.leaflet-interactive')).toHaveCount(1);
  }
  await page.locator('.asset-list .asset-select').click();
  await expect(page.locator('.asset-list .asset-select')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('.leaflet-popup-content')).toContainText(asset.assetNumber);
  await expectZoom(page, 17);
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click();
  await expectZoom(page, 16);
  await page.getByRole('button', { name: 'Selected asset', exact: true }).click();
  await expectZoom(page, 17);
  const centerBeforeBasemapChange = await readMapCenter(page);
  await chooseBasemap(page, 'Satellite');
  await waitUsableMap(page);
  await expect(page.locator('img.leaflet-tile').first()).toHaveAttribute('src', /World_Imagery\/MapServer\/tile\/17\//);
  await expectZoom(page, 17);
  expect(await readMapCenter(page)).toBe(centerBeforeBasemapChange);
  await expect(page.locator('.leaflet-overlay-pane path.leaflet-interactive')).toHaveCount(1);
  await expect(page.locator('.leaflet-popup-content')).toContainText(asset.assetNumber);
  await chooseBasemap(page, 'Streets');
  await waitUsableMap(page);
  await page.getByRole('button', { name: 'Full extent', exact: true }).click();
  await expectZoom(page, 16);
  await page.getByRole('button', { name: 'Legend', exact: true }).click();
  const legend = page.getByRole('region', { name: 'Legend', exact: true });
  await expect(legend.getByText('Good', { exact: true })).toBeVisible();
  await legend.getByRole('button', { name: 'Close', exact: true }).press('Escape');
  await expect(legend).toBeHidden();
  await expect(page.getByRole('button', { name: 'Legend', exact: true })).toBeFocused();
  await page.locator('.asset-list .asset-details').click();
  await expect(page.getByRole('dialog')).toContainText(asset.assetNumber);
  await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: 'العربية', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { name: "الخريطة والمؤشرات", exact: true })).toBeVisible();
  await info.attach('rtl-pilot', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
  expect(external, 'Build app with same-origin VITE_TILE_URL=/__test_tiles/{z}/{x}/{y}.png; external requests are blocked').toEqual([]);
});

test('R0.1 real nearby warning requires explicit continuation without a reason', async ({ page }) => {
  const url = requireFixture();
  const external = await isolateNetwork(page, url.origin);
  await signIn(page, url);
  const suffix = randomUUID().slice(0, 8);
  const category = await createCategory(page, suffix);
  let dialog = await fillAsset(page, category, `First ${suffix}`);
  const first = page.waitForResponse(response => response.url().endsWith('/api/v1/assets') && response.request().method() === 'POST');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  expect((await first).status()).toBe(201);
  await expect(dialog).toBeHidden();
  dialog = await fillAsset(page, category, `Second ${suffix}`);
  const warned = page.waitForResponse(response => response.url().endsWith('/api/v1/assets') && response.request().method() === 'POST');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  expect((await warned).status()).toBe(409);
  await expect(dialog.getByRole('heading', { name: 'Nearby assets found' })).toBeVisible();
  const confirmed = page.waitForResponse(response => response.url().endsWith('/api/v1/assets') && response.request().method() === 'POST');
  await dialog.getByRole('button', { name: 'Continue and save a separate asset', exact: true }).click();
  expect((await confirmed).status()).toBe(201);
  await expect(dialog).toBeHidden();
  const data = await search(page, suffix);
  expect(data.items).toHaveLength(2);
  await expect(page.locator('.leaflet-overlay-pane path.leaflet-interactive')).toHaveCount(1);
  // Both co-located items remain individually selectable in the real result list.
  await expect(page.locator('.asset-list .asset-select')).toHaveCount(2);
  expect(external).toEqual([]);
});

test('R0.1 actual committed response loss exposes unknown state and verifies original outcome', async ({ page }) => {
  const url = requireFixture();
  const external = await isolateNetwork(page, url.origin);
  await signIn(page, url);
  const suffix = randomUUID().slice(0, 8);
  const category = await createCategory(page, suffix);
  const dialog = await fillAsset(page, category, `Lost response ${suffix}`);
  let committed;
  let intercepted = false;
  await page.route('**/api/v1/assets', async route => {
    if (route.request().method() !== 'POST' || intercepted) return route.fallback();
    intercepted = true;
    // Forward to the REAL API/DB, observe its commit, then drop its response.
    // No successful API body is mocked or synthesized.
    const actual = await route.fetch();
    expect(actual.status()).toBe(201);
    committed = await actual.json();
    await route.abort('connectionreset');
  });
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Check save outcome', exact: true })).toBeVisible();
  await expect(dialog.getByLabel('Asset name', { exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: 'Check save outcome', exact: true }).click();
  await expect(dialog).toBeHidden();
  const result = await search(page, suffix);
  expect(result.items.map(item => item.id)).toEqual([committed.id]);
  expect(external).toEqual([]);
});
