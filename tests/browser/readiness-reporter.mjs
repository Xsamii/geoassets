export default class ReadinessReporter {
  skipped = 0;
  onTestEnd(_test, result) { if (result.status === 'skipped') this.skipped++; }
  onEnd(result) {
    if (this.skipped) {
      console.error(JSON.stringify({ status: 'NOT_READY', mandatoryBrowserSubcasesNotRun: this.skipped }));
      return { status: 'failed' };
    }
    console.log(JSON.stringify({ status: result.status, scope: 'Selected browser subcases, not physical-device/UAT/full acceptance' }));
  }
}
