import { test } from 'node:test';
import assert from 'node:assert/strict';
import Reporter from './browser/readiness-reporter.mjs';

function report(statuses, result = 'passed') {
  const logs = [];
  const originalLog = console.log;
  const originalError = console.error;
  console.log = console.error = value => logs.push(JSON.parse(value));
  try {
    const reporter = new Reporter();
    for (const status of statuses) reporter.onTestEnd({}, { status });
    return { override: reporter.onEnd({ status: result }), logs };
  } finally { console.log = originalLog; console.error = originalError; }
}

test('Browser evidence: discovering tests without executing cannot report PASS', () => {
  const result = report([]);
  assert.equal(result.logs[0].status, 'NOT_RUN');
  assert.equal(result.override, undefined);
});
test('Browser evidence: skipped mandatory selected case prevents readiness', () => {
  const result = report(['passed', 'skipped']);
  assert.equal(result.logs[0].status, 'NOT_READY');
  assert.equal(result.logs[0].mandatoryBrowserSubcasesNotRun, 1);
  assert.deepEqual(result.override, { status: 'failed' });
});
test('Browser evidence: actual failing execution stays failed', () => {
  assert.equal(report(['failed'], 'failed').logs[0].status, 'failed');
});
