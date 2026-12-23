import { test, expect } from '@playwright/test';

const fixture = process.env.GEOASSETS_COMPONENT_URL;
const tile = '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#e6ece8"/><path d="M0 128H256 M128 0V256" stroke="#aab9b0"/></svg>';
test.beforeEach(async ({ page }) => {
  test.skip(!fixture, 'NOT RUN: explicit HTTP loopback reusable-component fixture required');
  const url = new URL(fixture);
  expect(url.protocol).toBe('http:');
  expect(['localhost', '127.0.0.1', '[::1]']).toContain(url.hostname);
  expect(url.pathname).toBe('/tests/fixtures/map.html');
  await page.route('**/*', async route => {
    const target = new URL(route.request().url());
    const localTile = target.pathname.startsWith('/__component_tiles/');
    const publicTile = /^https:\/\/(?:[^/]+\.)?(?:stadiamaps\.com|openstreetmap\.org|arcgisonline\.com)\//.test(target.href);
    if (localTile || publicTile) {
      await route.fulfill({ status: 200, contentType: 'image/svg+xml', body: tile });
    } else if (target.origin !== url.origin) {
      await route.abort('blockedbyclient');
    } else await route.continue();
  });
  await page.goto(url.href);
  await expect(page.getByTestId('map-one').locator('.leaflet-container')).toBeVisible();
  await expect(page.getByTestId('map-two').locator('.leaflet-container')).toBeVisible();
  // Visibility is not viewport readiness: wait for the initial point extent and tiles.
  await loadedTiles(page.getByTestId('map-one'));
  await loadedTiles(page.getByTestId('map-two'));
  await expect.poll(() => zoomLevel(page.getByTestId('map-one'))).toBe(16);
  await expect.poll(() => zoomLevel(page.getByTestId('map-two'))).toBe(16);
});

async function openMapInfo(scope) {
  await scope.getByRole('button', { name: 'Map information', exact: true }).click();
  return scope.getByRole('region', { name: 'Map information', exact: true });
}
async function zoomLevel(scope) {
  const panel = await openMapInfo(scope);
  const zoom = Number((await panel.getByText(/^Zoom level:/).textContent()).split(':').at(-1).trim());
  await panel.getByRole('button', { name: 'Close', exact: true }).click();
  return zoom;
}
async function loadedTiles(scope) {
  await expect.poll(() => scope.locator('img.leaflet-tile').evaluateAll(images => images.length > 0 && images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
}
async function chooseBasemap(scope, label) {
  await scope.getByRole('button', { name: 'Basemap', exact: true }).click();
  await scope.getByRole('region', { name: 'Basemap', exact: true }).getByRole('button', { name: label, exact: true }).click();
}

test('generic maps keep independent datasets, controls and popup selection with safe literal labels', async ({ page }) => {
  const first = page.getByTestId('map-one');
  const second = page.getByTestId('map-two');
  // The first has two colocated feature records. Both must remain selectable in one popup.
  await expect(first.locator('.leaflet-overlay-pane path.leaflet-interactive')).toHaveCount(1);
  await expect(second.locator('.leaflet-overlay-pane path.leaflet-interactive')).toHaveCount(1);
  const secondZoom = await zoomLevel(second);
  const firstZoom = await zoomLevel(first);
  await first.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await expect.poll(() => zoomLevel(first)).toBe(firstZoom + 1);
  expect(await zoomLevel(second)).toBe(secondZoom);
  await first.locator('.leaflet-overlay-pane path.leaflet-interactive').click();
  const popup = first.locator('.leaflet-popup-content');
  await expect(popup.getByRole('button')).toHaveCount(2);
  await expect(popup).toContainText('Pump <img src=x onerror=alert(1)>');
  await expect(popup.locator('img')).toHaveCount(0);
  await popup.getByRole('button', { name: 'Valve', exact: true }).click();
  await expect(page.getByTestId('selected-one')).toHaveText('first-b');
  await expect(page.getByTestId('selected-two')).toHaveText('none');
  await second.locator('.leaflet-overlay-pane path.leaflet-interactive').click();
  await second.locator('.leaflet-popup-content').getByRole('button', { name: 'Inspection', exact: true }).click();
  await expect(page.getByTestId('selected-two')).toHaveText('second-a');
  await expect(page.getByTestId('selected-one')).toHaveText('first-b');
});

test('generic selected-feature navigation and map-click callback remain instance scoped', async ({ page }) => {
  const first = page.getByTestId('map-one');
  const second = page.getByTestId('map-two');
  const secondZoom = await zoomLevel(second);
  await page.getByRole('button', { name: 'Move first selection', exact: true }).click();
  await expect.poll(() => zoomLevel(first)).toBe(17);
  expect(await zoomLevel(second)).toBe(secondZoom);
  await expect(first.locator('.leaflet-popup-content')).toContainText('Pump <img src=x onerror=alert(1)>');
  await first.locator('.leaflet-container').click({ position: { x: 35, y: 35 } });
  await expect(page.getByTestId('picked-point-one')).not.toHaveText('none');
  const coords = JSON.parse(await page.getByTestId('picked-point-one').textContent());
  expect(coords.type).toBe('Point');
  expect(coords.coordinates).toHaveLength(2);
  expect(coords.coordinates.every(Number.isFinite)).toBe(true);
});

test('map remount cleans up Leaflet and leaves the other instance usable', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const first = page.getByTestId('map-one');
  const second = page.getByTestId('map-two');
  const secondZoom = await zoomLevel(second);
  for (let index = 0; index < 3; index++) {
    await page.getByRole('button', { name: 'Remount first map', exact: true }).click();
    await expect(first.locator('.leaflet-container')).toHaveCount(1);
    await expect(first.locator('.leaflet-overlay-pane path.leaflet-interactive')).toHaveCount(1);
    await first.locator('.leaflet-overlay-pane path.leaflet-interactive').click();
    await expect(first.locator('.leaflet-popup-content').getByRole('button')).toHaveCount(2);
  }
  await second.getByRole('button', { name: 'Zoom out', exact: true }).click();
  await expect.poll(() => zoomLevel(second)).toBe(secondZoom - 1);
  expect(errors).toEqual([]);
});

test('basemap controls preserve viewport and markers; popover identities and focus are instance scoped', async ({ page }) => {
  const first = page.getByTestId('map-one');
  const second = page.getByTestId('map-two');
  const firstTrigger = first.getByRole('button', { name: 'Basemap', exact: true });
  const secondTrigger = second.getByRole('button', { name: 'Basemap', exact: true });
  expect(await firstTrigger.getAttribute('aria-controls')).not.toBe(await secondTrigger.getAttribute('aria-controls'));
  await firstTrigger.click();
  await first.getByRole('region', { name: 'Basemap', exact: true }).press('Escape');
  await expect(first.getByRole('region', { name: 'Basemap', exact: true })).toBeHidden();
  await expect(firstTrigger).toBeFocused();
  const beforePanel = await openMapInfo(first);
  const before = await beforePanel.locator('.map-status').allTextContents();
  await beforePanel.getByRole('button', { name: 'Close', exact: true }).click();
  await chooseBasemap(first, 'Satellite');
  await loadedTiles(first);
  await expect(first.locator('img.leaflet-tile').first()).toHaveAttribute('src', /\/satellite\//);
  await expect(second.locator('img.leaflet-tile').first()).toHaveAttribute('src', /\/streets\//);
  const afterPanel = await openMapInfo(first);
  expect(await afterPanel.locator('.map-status').allTextContents()).toEqual(before);
  await afterPanel.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(first.locator('.leaflet-overlay-pane path.leaflet-interactive')).toHaveCount(1);
});

test('failed tiles disclose a warning and retry restores only the affected map', async ({ page }) => {
  const first = page.getByTestId('map-one');
  const second = page.getByTestId('map-two');
  await loadedTiles(first);
  await loadedTiles(second);
  const secondZoom = await zoomLevel(second);
  await page.route('**/__component_tiles/first/streets/**', route => route.fulfill({ status: 503, contentType: 'text/plain', body: 'synthetic tile failure' }));
  await chooseBasemap(first, 'Satellite');
  await loadedTiles(first);
  await chooseBasemap(first, 'Streets');
  await expect(first.getByRole('status').filter({ hasText: 'Map unavailable.' })).toBeVisible();
  await expect(second.getByRole('status').filter({ hasText: 'Map unavailable.' })).toHaveCount(0);
  await page.unroute('**/__component_tiles/first/streets/**');
  await first.getByRole('button', { name: 'Retry map', exact: true }).click();
  await loadedTiles(first);
  await expect(first.getByRole('status').filter({ hasText: 'Map unavailable.' })).toHaveCount(0);
  await expect(first.locator('.leaflet-overlay-pane path.leaflet-interactive')).toHaveCount(1);
  expect(await zoomLevel(second)).toBe(secondZoom);
});

test('shared form controls preserve labels, input values and explicit submit behavior', async ({ page }) => {
  const form = page.getByTestId('shared-form');
  await form.getByLabel('Reusable input', { exact: true }).fill('Retained input');
  await form.getByRole('button', { name: 'Ordinary action', exact: true }).click();
  await expect(page.getByTestId('submit-count')).toHaveText('0');
  await expect(form.getByLabel('Reusable input', { exact: true })).toHaveValue('Retained input');
  await form.getByRole('button', { name: 'Submit form', exact: true }).click();
  await expect(page.getByTestId('submit-count')).toHaveText('1');
});

test('shared data table preserves semantic headers, arbitrary row types and literal cell text', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Inspection readings', exact: true });
  await expect(table.getByRole('columnheader')).toHaveText(['Device', 'Reading']);
  await expect(table.getByRole('row')).toHaveCount(3);
  await expect(table.getByRole('cell')).toHaveText(['Sensor <script>', '42', 'Sensor B', '17']);
  await expect(table.locator('script')).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: 'Loading diagnostics' })).toBeVisible();
  await expect(page.getByText('No archived readings', { exact: true })).toBeVisible();
});

test('shared modal traps and restores focus and honors a temporarily blocked close', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Open reusable modal', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Reusable dialog', exact: true });
  const close = dialog.getByRole('button', { name: 'Close dialog', exact: true });
  const last = dialog.getByRole('button', { name: 'Last modal action', exact: true });
  await expect(close).toBeFocused();
  await close.press('Shift+Tab');
  await expect(last).toBeFocused();
  await last.press('Tab');
  await expect(close).toBeFocused();
  const lock = dialog.getByRole('button', { name: 'Lock closing', exact: true });
  await lock.click();
  await expect(close).toBeDisabled();
  await dialog.getByRole('button', { name: 'Unlock closing', exact: true }).press('Escape');
  await expect(dialog).toBeVisible();
  const input = dialog.getByLabel('Dialog input', { exact: true });
  await input.focus();
  await input.press('Shift+Tab');
  await expect(last).toBeFocused();
  await dialog.getByRole('button', { name: 'Unlock closing', exact: true }).click();
  await dialog.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
