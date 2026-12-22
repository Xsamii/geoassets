import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
let packagePath;
try { packagePath = require.resolve('@playwright/test/package.json'); }
catch {
  console.error(JSON.stringify({ status: 'NOT_RUN', reason: 'Pinned @playwright/test 1.58.2 is not installed; no browser was launched and no package was downloaded' }));
  process.exit(2);
}
const pkg = JSON.parse(readFileSync(packagePath, 'utf8'));
if (pkg.version !== '1.58.2') {
  console.error(JSON.stringify({ status: 'NOT_RUN', reason: 'Installed runner version differs from the reviewed pin' }));
  process.exit(2);
}
const result = spawnSync(process.execPath, [join(dirname(packagePath), 'cli.js'), 'test', '--config', 'playwright.config.mjs', ...process.argv.slice(2)], {
  cwd: fileURLToPath(new URL('.', import.meta.url)), env: process.env, stdio: 'inherit', windowsHide: true,
});
if (result.error) console.error(JSON.stringify({ status: 'BLOCKED', reason: result.error.message }));
process.exit(result.error ? 2 : (result.status ?? 1));
