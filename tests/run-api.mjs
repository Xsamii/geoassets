import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', fileURLToPath(new URL('./api/r01.test.mjs', import.meta.url))], {
  encoding: 'utf8',
  env: process.env,
  maxBuffer: 10 * 1024 * 1024,
});
process.stdout.write(result.stdout ?? '');
process.stderr.write(result.stderr ?? '');
if (result.error) {
  console.error(JSON.stringify({ status: 'BLOCKED', reason: result.error.message }));
  process.exit(2);
}
const skipped = Number(result.stdout.match(/^# skipped (\d+)/m)?.[1] ?? 0);
if (result.status !== 0) {
  console.error(JSON.stringify({ status: 'FAIL', exitCode: result.status, skipped, scope: 'Selected real API subcases only; not full application acceptance' }));
  process.exit(result.status ?? 1);
}
if (skipped > 0) {
  console.error(JSON.stringify({ status: 'NOT_READY', reason: 'Mandatory selected subcases remain NOT RUN', skipped }));
  process.exit(2);
}
console.log(JSON.stringify({ status: 'PASS', scope: 'Selected real API subcases only; browser/DB fault injection/load/human/full-product acceptance remain separate' }));
