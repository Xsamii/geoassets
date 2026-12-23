import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, copyFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { setTimeout } from 'node:timers/promises';

const root = fileURLToPath(new URL('../../', import.meta.url));
const evidence = join(root, 'docs/quality/evidence/COMMON-20261222');
mkdirSync(evidence, { recursive: true });
const port = process.env.GEOASSETS_COMPONENT_PORT ?? '5188';
const env = { ...process.env, GEOASSETS_COMPONENT_PORT: port, GEOASSETS_COMPONENT_URL: `http://127.0.0.1:${port}/tests/fixtures/map.html`, PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH ?? join(root, '.local/playwright-browsers') };
let serverLog = '';
let testLog = '';
let status;
const server = spawn(process.execPath, [join(root, 'tests/browser/serve-components.mjs')], { cwd: root, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
server.stdout.on('data', bytes => { serverLog += bytes; });
server.stderr.on('data', bytes => { serverLog += bytes; });
let serverError;
server.on('error', error => { serverError = error; });
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (serverError) throw serverError;
    if (server.exitCode !== null) throw new Error('Component server exited before readiness');
    try { ready = (await fetch(env.GEOASSETS_COMPONENT_URL, { signal: AbortSignal.timeout(1000) })).ok; } catch { /* bounded local startup */ }
    if (ready) break;
    await setTimeout(200);
  }
  if (!ready) throw new Error('Component fixture did not become ready');
  const runner = spawn(process.execPath, [join(root, 'tests/browser/run-components.mjs')], { cwd: root, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  runner.stdout.on('data', bytes => { testLog += bytes; process.stdout.write(bytes); });
  runner.stderr.on('data', bytes => { testLog += bytes; process.stderr.write(bytes); });
  const code = await new Promise((resolve, reject) => { runner.once('error', reject); runner.once('close', resolve); });
  status = { status: code === 0 ? 'PASS' : 'FAIL', exitCode: code, url: env.GEOASSETS_COMPONENT_URL };
  const resultsPath = join(root, 'artifacts/qa/components/results.json');
  if (existsSync(resultsPath)) {
    copyFileSync(resultsPath, join(evidence, 'components-results.json'));
    status.stats = JSON.parse(readFileSync(resultsPath, 'utf8')).stats;
  }
} catch (error) {
  status = { status: 'BLOCKED', reason: error.message };
  console.error(JSON.stringify(status));
} finally {
  server.kill();
  writeFileSync(join(evidence, 'component-server.log'), serverLog);
  writeFileSync(join(evidence, 'components.log'), testLog);
  writeFileSync(join(evidence, 'components-status.json'), JSON.stringify(status, null, 2) + '\n');
}
process.exitCode = status.status === 'PASS' ? 0 : 1;
