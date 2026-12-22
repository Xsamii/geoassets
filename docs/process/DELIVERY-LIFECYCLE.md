# GeoAssets lifecycle profile — G3 approved; local implementation authorized

Reusable rules: [LIFECYCLE-CORE](LIFECYCLE-CORE.md). Project bindings here follow [SRC-05](../sources/Client-Engineering-Authorization.md), superseding the old requirement to approve Product Design before engineering.

| Stage | State | Evidence / gate |
|---|---|---|
| BA v0.3 | Approved | SRC-04; #19 closed; unchanged FR/BR/AC |
| Product Design v0.3 | In Review | Final visual review #97 remains open and separate from automated DVC checks |
| Engineering Planning & Technical Specification v0.3 | Approved | Explicit Business Owner approval in [SRC-13](../sources/Client-G3-Approval-and-Claude-Implementation.md), 20 December 2026 |
| Implementation | In Progress | SRC-13/SRC-15 authorization; SRC-16 recovery #104 and defects #105-107; [implementation log](../implementation/Progress.md) |
| Application acceptance/release | Incomplete / not ready | Selected real API/domain/client subcases recorded; none of 57 criteria complete. Mandatory exact-10m fixture and browser HTTPS remain blocked. [Run ledger](../quality/Test-Runs.csv) |

G3 is satisfied by SRC-13; approval-only GitHub #100 was actually reconciled and closed during recovery on 21 December 2026. Saved pre-approval GitHub snapshots are historical. #97 remains final visual/design review. Application dependencies, actual tests, human reviews and release authorization still apply; approval alone does not complete implementation items. Earlier SRC-09-12 pending-G3 statements below describe their historical authorization boundary.

Nine business Features F-01–F-09 remain; maintenance/inventory/multi-tenancy remain excluded. Forty existing application Tasks are refined in [Task-Plan.csv](../engineering/Task-Plan.csv); planned [TC cases](../engineering/Test-Cases.csv) are NOT RUN. Engineering documents do not close application tasks. Actual results stay in [application coverage](../quality/Acceptance-Coverage.csv) / [runs](../quality/Test-Runs.csv); prototype evidence stays in product-design.

Mandatory failed/unrun criteria remain unmet even with an approved exception. Only an explicit BO scope-change decision with updated BA/AC/traceability can change mandatory scope, preserving prior results. No waiver or closed-issue ratio supplies readiness. Operational/security logs are separate from Business Audit History.

SRC-09 confirms a limited first-delivery direction; [R0.1 plan](../engineering/Delivery-Plan.md#first-release-target--src-09-15december2026) defines the proposed release slices for G3. This phases delivery without deleting full-product requirements. Required pilot evidence/approval must pass; deferred mandatory product criteria and incomplete parents remain unmet. A pilot release cannot be reported as whole-product acceptance, and its timing direction is not implementation authorization.

Performance baseline: <=3s pages/<=2s search at50 accounts/10,000 assets under approved measurement conditions; growth250/50,000 measured/documented without assuming concurrency or automatically transferring latency thresholds. [Delivery plan](../engineering/Delivery-Plan.md) proposes exact conditions; not approved or executed yet. Browser/device/visual, real geography, security/concurrency and restore require actual evidence. No government Production certification/SLA or RPO/RTO has been claimed.

SRC-10 adds text search to the limited pilot; [the current release estimate/CSV](../engineering/Delivery-Plan.md#detailed-r01-estimate--src-10-16december2026) supersedes the earlier missing slice forecast/search deferral. This does not alter generic lifecycle rules or authorize implementation/parallel application agents. Keep requested capacity, independent forecast, modeled elapsed overlap and measured actual results distinct.

SRC-11 compares phase/resource schedules for the same release scope. [Parallel proposal](../engineering/Delivery-Plan.md#parallel-agent-scenario--src-11-16december2026) preserves test/fix/review budgets, serialized shared ownership and integrated release gates. Modeled concurrency/coordination hours are not actual throughput, cost savings, delegated implementation or acceptance.
