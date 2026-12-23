import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';
const output = fileURLToPath(new URL('../../artifacts/qa/browser/', import.meta.url));
export default defineConfig({
  testDir: '.', testMatch: '*.spec.mjs', fullyParallel: false, workers: 1, retries: 0,
  timeout: 90_000, expect: { timeout: 15_000 }, outputDir: output,
  reporter: [['list'], ['./readiness-reporter.mjs'], ['json', { outputFile: output + '/results.json' }]],
  use: {
    ignoreHTTPSErrors: false, serviceWorkers: 'block', screenshot: 'only-on-failure',
    trace: 'off', video: 'off',
  },
  // Fresh isolated contexts; no user profile, CDP, extension or remote control.
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit-desktop', use: { ...devices['Desktop Safari'] } },
    { name: 'chromium-mobile', use: { ...devices['Pixel 5'] } },
    { name: 'webkit-mobile', use: { ...devices['iPhone 13'] } },
  ],
});
