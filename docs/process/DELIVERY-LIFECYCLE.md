# GeoAssets lifecycle profile — engineering review with parallel visual review

Reusable rules: [LIFECYCLE-CORE](LIFECYCLE-CORE.md). Project bindings here follow [SRC-05](../sources/Client-Engineering-Authorization.md), superseding the old requirement to approve Product Design before engineering.

| Stage | State | Evidence / gate |
|---|---|---|
| BA v0.3 | Approved | SRC-04; #19 closed; unchanged FR/BR/AC |
| Product Design v0.3 | In Review | Final visual review #97 remains open and separate from automated DVC checks |
| Engineering Planning & Technical Specification v0.2.1 | In Review | SRC-05 authorizes it concurrently; [package](../engineering/README.md), decisions awaiting review |
| Implementation | Blocked | Requires explicit approval of engineering baseline at #100; no application code/migrations executed |
| Application acceptance/release | NOT RUN / not ready | All57 mandatory AC remain NOT RUN; design/spec checks do not satisfy them |

GitHub: remove #97 as blocker of engineering #87/#100, retain nine application Epics blocked by #100. #97 is visual/design review, not an engineering-entry approval gate. #100 is an OPEN review request, not approval supplied by labels or test counts. Changes in source, gates and linked artifacts retain history.

Nine business Features F-01–F-09 remain; maintenance/inventory/multi-tenancy remain excluded. Forty existing application Tasks are refined in [Task-Plan.csv](../engineering/Task-Plan.csv); planned [TC cases](../engineering/Test-Cases.csv) are NOT RUN. Engineering documents do not close application tasks. Actual results stay in [application coverage](../quality/Acceptance-Coverage.csv) / [runs](../quality/Test-Runs.csv); prototype evidence stays in product-design.

Mandatory failed/unrun criteria remain unmet even with an approved exception. Only an explicit BO scope-change decision with updated BA/AC/traceability can change mandatory scope, preserving prior results. No waiver or closed-issue ratio supplies readiness. Operational/security logs are separate from Business Audit History.

SRC-09 confirms a limited first-delivery direction; [R0.1 plan](../engineering/Delivery-Plan.md#first-release-target--src-09-15december2026) defines the proposed release slices for G3. This phases delivery without deleting full-product requirements. Required pilot evidence/approval must pass; deferred mandatory product criteria and incomplete parents remain unmet. A pilot release cannot be reported as whole-product acceptance, and its timing direction is not implementation authorization.

Performance baseline: <=3s pages/<=2s search at50 accounts/10,000 assets under approved measurement conditions; growth250/50,000 measured/documented without assuming concurrency or automatically transferring latency thresholds. [Delivery plan](../engineering/Delivery-Plan.md) proposes exact conditions; not approved or executed yet. Browser/device/visual, real geography, security/concurrency and restore require actual evidence. No government Production certification/SLA or RPO/RTO has been claimed.

SRC-10 adds text search to the limited pilot; [the current release estimate/CSV](../engineering/Delivery-Plan.md#detailed-r01-estimate--src-10-16december2026) supersedes the earlier missing slice forecast/search deferral. This does not alter generic lifecycle rules or authorize implementation/parallel application agents. Keep requested capacity, independent forecast, modeled elapsed overlap and measured actual results distinct.

SRC-11 compares phase/resource schedules for the same release scope. [Parallel proposal](../engineering/Delivery-Plan.md#parallel-agent-scenario--src-11-16december2026) preserves test/fix/review budgets, serialized shared ownership and integrated release gates. Modeled concurrency/coordination hours are not actual throughput, cost savings, delegated implementation or acceptance.
