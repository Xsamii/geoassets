# GeoAssets — Delivery, Quality & Estimate Plan v0.2

**Plan only; Implementation BLOCKED by #100.** [SRC-05](../sources/Client-Engineering-Authorization.md) permits Engineering Planning concurrently with visual review, not application delivery. The same 40 application Tasks, 20 application Stories and nine business Epics remain; governance work is separate. No engineering/document check counts as an application test run.

## 1. Sequence and existing backlog

| Package | Existing scope | Dependency / exit evidence |
|---|---|---|
| P0 | #99 technical study, #100 approval; T-09-02-01 measurement/operations and T-09-03-01 growth follow-through | BO resolves ED prerequisites, explicitly approves engineering version. Actual bootstrap/CI/env work then belongs in T-01-01-01/T-09-02-01, not an unapproved prebuild |
| P1 | F-01 access + F-03 categories | Provisioning, live sessions, direct API denial, uniqueness/last-admin races. Category data needed before assets |
| P2 | F-02 assets/photos/deletion + F-08 bilingual/date work from the beginning | Stable IDs, valid FK/point, image choices, ETag, hidden/deleted views; language built with each screen, not a final translation pass |
| P3 | F-05 real map/boundary + F-04 shared query | Licensed boundary/basemap, physical phone tests, consistent complete match set and overlap discovery; no synthetic geometry as proof |
| P4 | F-06 proximity + F-09 failure/idempotency/concurrency | Real PostGIS threshold, preflight/commit recheck, changed candidates, unknown outcome replay, permission/deletion races |
| P5 | F-07 global indicators + cross-feature regression | All active conditions, zero categories, filters do not change global counts |
| P6 | T-09-02-02 / T-09-03-02 + UAT/handover | Full mandatory AC evidence, browser/device/security/performance/recovery, fixed/retested blockers, explicit acceptance/delivery authorization |

The preparatory wording in T-05-01-01/T-09-02-01/T-09-03-01 now links this engineering study; their application deliverables and measurements remain blocked and unexecuted. Do not duplicate those tasks or close them because a design note exists. [Task-Plan.csv](Task-Plan.csv) refines their output, dependency and role without replacing IDs. Existing GitHub parent links are preserved. Advisory documents alone do not finish delivery Stories.

## 2. Estimates, resources and critical path

All values below are **planning estimates**, not elapsed work measurements or AI savings. Day=8 hours, week=5 working days; holidays/approval waits excluded. Two-point ranges are uncertainty bounds, not confidence intervals. Task estimates include implementation/review or QA/rework as identified; no independent time study is available.

| Feature | Existing Tasks | Estimated person-days, low–high |
|---|---:|---:|
| F-01 | 6 | 9–15 |
| F-02 | 6 | 9–15 |
| F-03 | 4 | 3.5–7 |
| F-04 | 4 | 4.5–8 |
| F-05 | 4 | 7–12 |
| F-06 | 4 | 5–9 |
| F-07 | 2 | 1.75–3.5 |
| F-08 | 4 | 3–5 |
| F-09 | 6 | 10–15.5 |
| **Total** | **40** | **52.75–90** |

The [estimate model](Estimate-Model.json) is calculated from the Task CSV: sums, DAG cycle check, dependency-only longest path, and a simple deterministic resource schedule. It is a planning calculation, not an optimal schedule or measured team velocity. Resource model serializes all work allocated to one role; it does not assume infinite developers.

**Dependency-only critical path** (18–28.5 working days, unlimited available capacity elsewhere):

T-09-02-01 → T-01-01-01 → T-03-01-01 → T-02-01-01 → T-05-01-01 → T-06-01-01 → T-06-02-01 → T-09-01-01 → T-09-01-02 → T-09-02-02.

That is not a delivery promise: one engineer cannot work on every parallel branch simultaneously. Resource model for **one fullstack engineer + one QA available full time** gives37.5–59.5 working days before contingency (~7.5–11.9 weeks); a separate **proposed20% risk reserve** yields approximately9–15 weeks. **One fullstack + QA at50%** gives44.5–82 working days (~8.9–16.4 weeks), or11–20 weeks with the same proposed reserve. GIS data approval, hosting procurement, reviewer availability, learning a new stack and real-map performance can add external wait beyond both. React experience is confirmed in SRC-06; C# experience, staffing/capacity and dates remain unknown.

For this small system, start with one experienced fullstack engineer and shared QA, increasing QA capacity during integration/acceptance if a shorter date is needed; add a second engineer only if the deadline or skill gap justifies the handoff cost. GIS/BO and operations participation is needed at specified gates; their unmeasured availability is not silently assumed. Approve a calendar after staff/capacity and ED-03 decisions; reestimate after first implemented/verified slice using actual throughput without claiming that AI reduces the estimates automatically.

## 3. Test design and traceability

[Test-Cases.csv](Test-Cases.csv) contains57 mandatory logical cases TC-01–TC-57 tied to AC-01–AC-57 and existing Stories/Tasks. Each logical case has boundary/negative/concurrent subcases from the approved AC; it is not one happy-path assertion. Test definitions are **NOT RUN**. During implementation, executable subcase IDs inherit the TC parent; do not mark an AC PASS until every required subcase and relevant integration path passes. Existing application [coverage](../quality/Acceptance-Coverage.csv) and [run ledger](../quality/Test-Runs.csv) remain the source of actual application outcomes.

| Layer | Meaningful evidence required |
|---|---|
| Unit | Independent search-normalization examples per Arabic group; literal wildcard handling; Unicode scalar boundaries; Riyadh date conversion; no tests that only assert the implementation helper calls itself |
| DB/API integration | Actual PostgreSQL/PostGIS test instance with reviewed migrations; real unique/FK transactions, two-connection barriers for last admin/category deletion/ID races; stale updates and deletion; duplicate command in parallel; fail after commit and before response. In-memory SQLite or mocks cannot substitute |
| Spatial | Approved boundary checksum/version; independent inside/on/outside fixtures including coastal/island areas; independently generated9.9/10/10.1m pairs and another category/deleted/self, no rounding tolerance added to business threshold |
| Security | Unauthenticated/direct viewer requests across every endpoint/photo/operation; stopped/changed-role sessions on next request; write racing revocation; CSRF, mass assignment, tampered IDs/ETags/confirmation/key reuse, image content/type/decode limits, password reset/recovery/no secret logs |
| Browser | Actual app with real API/DB; Arabic/English desktop/mobile journeys; photo failure keep/remove, unknown outcome, stale/latest review, keyboard/modal focus, cluster/co-located asset discovery, complete map/list set and global indicators |
| Manual visual/device | Screenshots alone are insufficient; reviewer signs visual result separately. Real map pan/zoom/tap/popups, readable labels, touch vs page scroll, poor connection, at least actual Android Chrome and iPhone Safari when available; not declared PASS from Edge emulation |
| Operations | Restore a backup into a clean isolated environment; measure recovery, bootstrap/last-admin recovery, key persistence, artifact rollback and log sanitization. A runbook is not an executed restore |

CI proposal after approval: format/static analysis + unit + OpenAPI compatibility; isolated ephemeral PostgreSQL/PostGIS integration; Playwright Chromium/Firefox/WebKit tests; dependency/license/secret scan; build immutable artifact with SHA. Physical Safari/device and UAT checks remain separate required evidence. A missing browser/DB or skipped job reports NOT RUN/BLOCKED and fails readiness for the affected mandatory scope. Current prototype harness remains a design tool, not this future suite.

## 4. Performance measurement proposal ED-09

Must be reviewed before testing, and changed by an explicit measurement decision with effect recorded. Requirements remain <=3s pages and<=2s search/filter at50 accounts/10,000 assets; growth250/50,000 is measured/documented, not assigned the same threshold automatically.

- Record exact app/artifact/DB/PostGIS/browser/device versions, hardware, server region, licensed tile provider, independent network measurements and dataset seed. Suggested server sizing is in Solution Design; suggested client profile is a mid-range laptop and actual mid-range phone, stable20Mbps down/5up, RTT80ms. These are assumptions, not field measurements.
- Primary proposed concurrent load:10 active sessions (8viewer/2admin) from50 accounts; separate stress sensitivity at25/50 active sessions. Growth:250 accounts with25active, plus50active sensitivity. Do not rename50accounts to50concurrent or use lower concurrency silently to get a pass; BO approves actual conditions.
- Navigation timer starts at user navigation and ends when page content, the default visible real basemap and initial asset result/markers are usable, **including third-party tile time** and requested first-detail photo where relevant. Also report shell/API/tile/photo timings separately; fast shell cannot hide a map missing after3s. A tile outage exercises failure UX and is not a successful page-latency sample.
- Search timer starts at Apply and ends when matching list and the complete matching map dataset/representative clusters are available and marker/result selection works. Chunk completion matters; first-page-only or blank filtered map is not completion. Use unfiltered/zero/few/many results and independent Arabic/date/category scenarios. Map has no viewport-only scope substitute.
- Run cold and warm cache separately; suggested30 measured navigation/search observations per required route/profile,5-minute warmup and15-minute mixed read/write run, report every raw sample, min/p50/p95/max/errors. **Proposed strict gate:** every measured mandatory-scenario sample satisfies the respective bound, with zero incorrect results; p95 alone cannot override a >limit mandatory sample. If BO adopts a statistical definition, record that explicit clarification and update specification/traceability; no test-report waiver supplies it.
- Suggested synthetic distribution:3conditions, categories includingzero/deleted-only, Arabic/English names, exact co-located points, two date edges,20%photos with1MB typical and cases at5MB limit. Those are workload fixtures, not measured real utilization; add image-heavy sensitivity and report it separately. Growth fixtures use the same distribution plus50,000-assets complete-map query.
- If mandatory baseline fails: create bug/bottleneck evidence, profile SQL payload/render/tile cost, fix/retest; consider query/indices/serialization/clustering optimization or approved library/provider change. Do not silently cap results, exclude tiles, relax threshold, or mark partial loading PASS. Measurement plan approval does not itself mean performance passed.

## 5. Defects, exceptions and release

Trace: source/decision → Feature → Epic/Story/Task → FR/BR/AC → TC/subcase → Run + environment → observed result → bug → fix SHA → retest. Existing design defects keep their PD artifact classification. Actual app failures create app Bugs and reopen affected readiness/Story/Feature when necessary, with old failed runs preserved.

**An approved exception cannot convert a mandatory failed/unrun criterion to PASS, Done or release-ready.** It may document a nonmandatory limitation or explicitly approve delivery of a narrower, separately identified scope, but the original mandatory item remains unmet until BO issues a scope-change decision, updates BA/AC/traceability, and reviews the effect. Overall success or closed-issue percentages never overrule that. Do not exclude failed tests from denominators.

Release gates after implementation: approved engineering baseline and any changed scope; every mandatory criterion satisfied by real app evidence; visual/UAT review and required device/recovery checks; blocking defects resolved/retested; identifiable artifact/migration/backup/restore/rollback/runbook; actual delivery authorization. Initial deployment is not a claim of government Production certification/SLA. Draft releases of design/planning documents are clearly separate from application releases.

## 6. AI and automation

Use AI to draft code/tests/migrations/contracts, compare diffs, explain actual failures and automate repeatable checks after approval. Human engineering review concentrates on auth/transactions/SQL spatial units/licensing/API changes and independent expected values. AI-generated SQL/tests must run against real constraints; a plausible explanation is not evidence. Keep generic Skills separated from project bindings; date-sensitive guidance checked against current official sources.

Measure actual start/end intervals, correction counts, tool/runtime when available, review minutes if supplied, token/invoice/currency only from metered data. Estimates above are not actual effort; no savings, productivity multiplier or cost reduction claimed. The [cross-project exercise](../process/evaluations/RoomBook-Transfer-01.md) tests transfer on a different brief with self-review; it is not independent causal proof that Skills or AI save time.

## SRC-06 frontend revision and estimate status

React + TypeScript/Vite replaces Razor Pages in v0.2; backend remains ASP.NET Core Web API. Existing40 Task IDs and57 TC IDs remain. Feature work now includes React components/state/API adapters for frontend owners and services/auth/DB for backend owners, with contract/integration review shared. Fullstack in the estimate model is a hypothetical combined React+C# role, not confirmed staffing. The52.75–90 person-day bounds and9–15/11–20-week scenarios are retained provisional baseline estimates, not a measured React forecast or a claim of zero transition cost/savings. Re-estimate ownership, frontend setup, contract generation and integration after staffing and an approved first slice; approval #100 must review this change. No application or React build executed.

Add component-state checks and client-route refresh/API-404 distinction to existing T-01-01-01/02 and T-09-02-02, filter request identity/cancellation to T-04-02-01/02, and React/Leaflet cleanup/overlap/keyboard cases to T-05-02-01/02. Keep E2E/security/spatial checks on real backend/DB.
