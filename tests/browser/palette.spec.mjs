import { test, expect } from '@playwright/test';
import { requireFixture, isolateNetwork, signIn } from './helpers.mjs';

// Literal reference values from Product Design v0.3, not values read from the app.
const reference = {
  light: { bg: 'rgb(244, 246, 245)', surface: 'rgb(255, 255, 255)', ink: 'rgb(27, 48, 40)', border: 'rgb(207, 218, 211)', action: 'rgb(18, 105, 78)', onAction: 'rgb(255, 255, 255)', soft: 'rgb(230, 242, 236)', warning: 'rgb(138, 76, 5)', danger: 'rgb(160, 44, 44)' },
  dark: { bg: 'rgb(16, 26, 23)', surface: 'rgb(25, 38, 32)', ink: 'rgb(231, 241, 236)', border: 'rgb(64, 84, 73)', action: 'rgb(151, 216, 185)', onAction: 'rgb(16, 47, 35)', soft: 'rgb(37, 61, 49)', warning: 'rgb(244, 197, 120)', danger: 'rgb(255, 179, 173)' },
};

for (const colorScheme of ['light', 'dark']) {
  test(`APP-DEF-01 ${colorScheme} palette follows the prototype across login and map controls`, async ({ page }, info) => {
    const url = requireFixture();
    const external = await isolateNetwork(page, url.origin);
    const colors = reference[colorScheme];
    await page.emulateMedia({ colorScheme });
    await page.addInitScript(() => localStorage.setItem('geoassets.language', 'en'));
    await page.goto(new URL('/login', url).href);
    await expect(page.locator('html')).toHaveCSS('background-color', colors.bg);
    await expect(page.locator('.login')).toHaveCSS('background-color', colors.surface);
    await expect(page.locator('.login')).toHaveCSS('color', colors.ink);
    const login = page.getByRole('button', { name: 'Sign in', exact: true });
    await expect(login).toHaveCSS('background-color', colors.action);
    await expect(login).toHaveCSS('color', colors.onAction);
    await login.hover();
    await expect(login).toHaveCSS('background-color', colors.action);
    await signIn(page, url);
    await expect(page.locator('.app-sidebar')).toHaveCSS('background-color', colors.surface);
    const active = page.locator('.app-nav a[aria-current="page"]');
    await expect(active).toHaveCSS('color', colors.action);
    await expect(active).toHaveCSS('background-color', colors.soft);
    await expect(page.locator('.stat-card--total')).toHaveCSS('background-color', colors.surface);
    await expect(page.locator('.stat-card--total')).toHaveCSS('border-top-color', colors.border);
    await expect(page.locator('.stat-card--total dd')).toHaveCSS('color', colors.ink);
    await expect(page.locator('.map-tool-rail')).toHaveCSS('background-color', colors.surface);
    await page.getByRole('button', { name: 'Legend', exact: true }).click();
    await expect(page.locator('.map-tool-popover')).toHaveCSS('background-color', colors.surface);
    await expect(page.locator('.map-tool-popover .condition.maintenance')).toHaveCSS('color', colors.warning);
    await expect(page.locator('.map-tool-popover .condition.out_of_service')).toHaveCSS('color', colors.danger);
    await info.attach(`prototype-palette-${colorScheme}`, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
    expect(external).toEqual([]);
  });
}
