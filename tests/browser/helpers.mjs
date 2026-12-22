import { expect, test } from '@playwright/test';
export const env = process.env;
export function requireFixture(url = env.GEOASSETS_BROWSER_URL) {
  const missing = ['GEOASSETS_TEST_ADMIN_USERNAME', 'GEOASSETS_TEST_ADMIN_PASSWORD'].filter(key => !env[key]);
  test.skip(!url || missing.length > 0 || env.GEOASSETS_TEST_DATABASE_ISOLATED !== 'YES', 'NOT RUN: real HTTPS local application, synthetic credentials and isolated database acknowledgement required');
  const parsed = new URL(url);
  expect(parsed.protocol).toBe('https:');
  expect(['localhost', '127.0.0.1', '[::1]']).toContain(parsed.hostname);
  return parsed;
}
export async function isolateNetwork(page, origin) {
  const external = [];
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    const diagnosticSatellite = route.request().method() === 'GET' && url.origin === 'https://services.arcgisonline.com' && /^\/ArcGIS\/rest\/services\/World_Imagery\/MapServer\/tile\/\d+\/\d+\/\d+$/.test(url.pathname);
    const diagnosticClean = route.request().method() === 'GET' && url.origin === 'https://tiles.stadiamaps.com' && /^\/tiles\/stamen_toner_background\/\d+\/\d+\/\d+\.png$/.test(url.pathname);
    if ((url.origin === origin && url.pathname.startsWith('/__test_tiles/')) || diagnosticSatellite || diagnosticClean) {
      await route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#e6ece8"/><path d="M0 0H256V256H0Z M0 128H256 M128 0V256" fill="none" stroke="#aab9b0"/><text x="8" y="24" font-size="14">LOCAL TEST TILE</text></svg>' });
      return;
    }
    if (url.origin !== origin) {
      external.push(url.origin);
      await route.abort('blockedbyclient');
      return;
    }
    await route.continue();
  });
  return external;
}
export async function signIn(page, url) {
  await page.addInitScript(() => localStorage.setItem('geoassets.language', 'en'));
  await page.goto(new URL('/login', url).href);
  await page.getByLabel('Username', { exact: true }).fill(env.GEOASSETS_TEST_ADMIN_USERNAME);
  await page.getByLabel('Password', { exact: true }).fill(env.GEOASSETS_TEST_ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Map dashboard', exact: true })).toBeVisible();
  await expect(page.locator('.results')).toHaveAttribute('aria-busy', 'false');
}
export async function createCategory(page, suffix) {
  await page.getByRole('link', { name: 'Categories', exact: true }).click();
  await page.getByRole('button', { name: 'New category', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Arabic name', { exact: true }).fill(`متصفح ${suffix}`);
  await dialog.getByLabel('English name', { exact: true }).fill(`Browser ${suffix}`);
  const saved = page.waitForResponse(response => response.url().endsWith('/api/v1/categories') && response.request().method() === 'POST');
  await dialog.getByRole('button', { name: 'Save category', exact: true }).click();
  expect((await saved).status()).toBe(201);
  await expect(dialog).toBeHidden();
  await page.getByRole('link', { name: 'Map dashboard', exact: true }).click();
  return `Browser ${suffix}`;
}
export async function fillAsset(page, category, name) {
  await page.getByRole('button', { name: 'Register asset', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Asset name', { exact: true }).fill(name);
  await dialog.getByLabel('Category', { exact: true }).selectOption({ label: category });
  await dialog.getByLabel('Longitude', { exact: true }).fill('46.6753');
  await dialog.getByLabel('Latitude', { exact: true }).fill('24.7136');
  return dialog;
}
export async function waitUsableMap(page) {
  await expect(page.getByRole('region', { name: 'Location', exact: true }).first()).toBeVisible();
  await expect.poll(() => page.locator('img.leaflet-tile').evaluateAll(images => images.length > 0 && images.every(img => img.complete && img.naturalWidth > 0))).toBe(true);
  await expect(page.getByText('Map unavailable.', { exact: false })).toBeHidden();
}
export async function search(page, text) {
  await page.getByLabel('Search by asset name or number', { exact: true }).fill(text);
  const response = page.waitForResponse(item => item.url().endsWith('/api/v1/asset-queries') && item.request().method() === 'POST');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const received = await response;
  expect(received.status()).toBe(200);
  const data = await received.json();
  expect(data.totalMatches).toBe(data.items.length);
  await expect(page.locator('.results')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('.asset-list > li')).toHaveCount(data.totalMatches);
  return data;
}
