import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

// Isolated reusable-component fixture only. This does not alter the real app's HTTPS checks.
const output = fileURLToPath(new URL('../../artifacts/qa/components/', import.meta.url));
export default defineConfig({
  testDir: '.', testMatch: 'reusable-map.component.mjs',
  fullyParallel: false, workers: 1, retries: 0,
  timeout: 30_000, expect: { timeout: 10_000 }, outputDir: output,
  reporter: [['list'], ['./readiness-reporter.mjs'], ['json', { outputFile: output + '/results.json' }]],
  use: {
    ignoreHTTPSErrors: false, serviceWorkers: 'block', screenshot: 'only-on-failure',
    trace: 'off', video: 'off', reducedMotion: 'reduce',
  },
  projects: [{ name: 'chromium-components', use: { ...devices['Desktop Chrome'] } }],
});
