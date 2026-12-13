# GeoAssets lifecycle profile — Product Design review

General stage/state/Ready/Done/defect/retest/change/release rules are in [LIFECYCLE-CORE](LIFECYCLE-CORE.md), reusable without GeoAssets business content. This profile binds them to this project.

## Current approvals and gates

| Stage | State | Evidence / gate |
|---|---|---|
| BA v0.3 | Approved | [SRC-04](../sources/Client-Approval-BA-v0.3.md); BA sign-off #19 and reviewed analysis work close |
| Product Design v0.1 | In Review | [Design package](../product-design/README.md); Business Owner approval pending |
| Engineering Planning & Solution Design | Blocked | Requires Product Design approval, then review of its own outputs |
| Implementation | Blocked | All necessary phases must be approved; no application implementation now |
| Application acceptance/release | Not run / not ready | Application absent; prototype checks are not application acceptance |

Do not retain a resolved BA gate as the reason for all future blockage. GitHub dependencies follow Product Design approval → Engineering approval → application readiness. Passing checks or issue labels cannot supply Business Owner approval.

## Scope and completion

There remain nine business Features F-01–F-09. Governance epics organize work and are not additional application Features. Maintenance, inventory and the other exclusions remain future scope. Existing delivery tasks are business-level placeholders; refinement/estimation follows authorized Engineering Planning.

Apply the reusable core to each Feature's approved FR/BR/AC/NFR and shared dependencies. Hidden buttons do not prove backend authorization; schematic points do not prove boundaries/metres; in-memory results do not prove durable or concurrent save guarantees. Work-item Done must identify which kind of output actually completed.

## Records

- [Requirements and rules](../Traceability-Matrix.md), [Business Backlog](../Project-Backlog.md).
- [Application coverage](../quality/Acceptance-Coverage.csv) / [runs](../quality/Test-Runs.csv): all application criteria remain NOT RUN.
- [Product-design review](../product-design/README.md): separate DVC checks, design defects and before/red/green evidence.
- [Skill evaluation](SKILL-EVALUATION.md), [practical results](../product-design/Design-Review.md), [time tracking](TIME-TRACKING.md).
- [Bug form](../../.github/ISSUE_TEMPLATE/bug_report.yml): actual defects identify artifact type and affected work/criterion/run.

## GeoAssets release conditions — later stage

Mandatory response targets: <=3-second pages and <=2-second search/filtering at 50 accounts/10,000 assets under approved measurement conditions. Growth to 250 accounts/50,000 assets needs justification without core redesign, measurement and documentation, not assumed concurrency or automatic transfer of the initial latency targets.

Actual application languages, supported browsers/devices, authorization/concurrency/failure behaviour and accessibility basics need evidence. No invented SLA/RPO/RTO, government Production requirement or full business audit history. Supply appropriate operating/recovery guidance and delivery authorization when that stage is reached; none is claimed complete now.
