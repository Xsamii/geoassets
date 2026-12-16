# Engineering v0.3 — review evidence and limits

## Current SRC-12 — requested16-hour capacity, unsupported target

[Source/interpretation](../sources/Client-R01-Sixteen-Hour-Target.md), [current plan](Delivery-Plan.md), [retargeted model](Estimate-Model.json).16working hours (2x8) supersedes the requested40-hour capacity. It does not change R0.1/search, any testing/fix/review budget, phase/resource witness or G3. Current two-agent central31.75h leaves15.75h gap; every published scenario exceeds16. The central zero-extra-coordination dependency-only bound is22.75h before contention, so the current inputs do not support16even by adding agents. This is model infeasibility under assumptions, not a universal physical impossibility or an observed app result.

The calculator's `--retarget-only --write` reuses unchanged work/resource inputs and existing witnesses, rejecting changed input fingerprints instead of silently shrinking durations. Detailed baseline inputs and the schedule CSV were directly compared with the pre-change commitd09e19fb7b5bd2695517d1d8f7c62b0ba0216a18 and are identical. If16means aggregated activity hours, the55h two-agent activity estimate also exceeds the budget. Earlier40h margins remain explicitly historical.

[Four scoped document checks](evidence/ENG-REVIEW-20261216T102313697776Z/report.json): ENG-C03/C04/C05/C07 =4PASS/0FAIL/0NOT RUN for arithmetic, retargeting, traceability, unchanged approved rows and links. The report separately records **deliveryTargetAssessment.status=NOT_SUPPORTED_BY_CURRENT_ESTIMATE**; consistency PASS does not mean deadline PASS or release readiness. Actual application AC remain NOT RUN. [GitHub verification](../backlog/verification.json):103items/91links, no errors; #99/#100 now show16and unsupported status. No application agents/worktrees/code, scope cuts or G3 approval.

## Historical SRC-11 —40-hour comparison

The following source/resource records describe the earlier40-hour requested capacity and positive margins; they are not the current target.

## Current SRC-11 — parallel-agent scenario, same scope/checks

[Comparative plan](Delivery-Plan.md#parallel-agent-scenario--src-11-16december2026), [phase/resource CSV](R0.1-Parallel-Schedule.csv), [reproducible calculator](../../scripts/estimate-r01-parallel.py), [inputs/results](Estimate-Model.json).

The original SRC-10 detailed unit/scope/test/fix/review inputs were compared directly with the pre-study baseline commit4574aa100bf02524f90df608a2ca53bb363630c8 and are identical.51central activity hours remain in every profile; two/threeagents add4/6coordination hours. A phase/resource model permits authoring against stable contracts before dependent runtime completion, but preserves all real-run/component-review/merge/final-test gates. Single refined-agent control41.5elapsed hours distinguishes scheduling refinement from agent-count changes; two-agent central31.75h/55activities leaves8.25inside40; three-agent variants32–33h/57activities add no material gain in these dispatches. Two-agent high scenario49.3h exceeds40. No optimality, measured speed, probabilities or cost savings claimed; one human reviewer and checker capacity remain finite.

[Four selected document checks](evidence/ENG-REVIEW-20261216T101234614210Z/report.json): ENG-C03/C04/C05/C07 =4PASS/0FAIL/0NOT RUN. Checks include prior release arithmetic plus same per-unit phase budgets, replayable low/central/high witnesses, exact job presence/durations, dependencies and exclusive agent/human/check resources. Negative controls reject a removed mandatory human review and overlapping human reviews: [missing review](evidence/ENG-REVIEW-20261216T101234614210Z/parallel-negative-missing_human_review.json), [review collision](evidence/ENG-REVIEW-20261216T101234614210Z/parallel-negative-overlapping_human_reviews.json). Earlier negative estimate controls remain. This validates the planning model, not actual concurrency/app delivery or application tests.

[Live GitHub verification](../backlog/verification.json):103items/91parent links, expected19Done/69Blocked/15InReview, no errors; #99/#100 include the proposal. #100 remains open; no application agents/worktrees/code or acceptance run started. All57app AC remain NOT RUN. G3/actual-work authorization, tooling/device/reviewer availability and real integrated evidence remain necessary.

## Historical SRC-10 single-lane estimate

The following source/estimate records remain valid for their earlier resource assumptions; SRC-11 adds a comparative proposal without rewriting the51-hour workload or deleting earlier results.

## Current SRC-10 — R0.1 search and bottom-up estimate

The user explicitly added name/asset-number search and requested independent implementation/test/fix estimates and40-hour feasibility. [Detailed plan](Delivery-Plan.md#detailed-r01-estimate--src-10-16december2026), [26existing Task allocations](R0.1-Task-Estimates.csv), [structured15package/phase inputs](Estimate-Model.json).

Forecast: implementation21.75h +test authoring/run15.75h +bounded fix/retest8h +human review5.5h =51serialized hours. Low/central/high judgement scenarios35/51/79h; no measured delivery velocity/currency/AI-saving multiplier. A conditional1.5h overlap, explicitly bounded by real machine-test runtime and available independent work, models49.5elapsed hours.51hours of work remain; no checks are removed.40requested hours do not cover expected demand (9.5h gap); do not recommend a lower target. Seven working days at up to8hours/day is a recommendation, not assumed deadline approval. External setup/reviewer/device waits and repeated failures can add time.

[Current five selected document checks](evidence/ENG-REVIEW-20261216T095004490981Z/report.json): ENG-C03/C04/C05/C07/C09 =5PASS/0FAIL/0NOT RUN. Verify arithmetic, per-phase/per-parent/CSV totals without double counting, dependency order, daily intersections, overlap resource bounds, included text-search scope, unchanged approved definitions, links and task-spec consistency. Negative controls actually remove required testing hours and overclaim overlap, and are rejected: [missing phase](evidence/ENG-REVIEW-20261216T095004490981Z/estimate-negative-missing_test_hours.json), [overclaimed overlap](evidence/ENG-REVIEW-20261216T095004490981Z/estimate-negative-overclaimed_overlap.json). This does not measure estimates or execute app tests. Unchanged OpenAPI/prototype/Skill evidence remains historical and is reused within its limits.

[Read-only GitHub verification](../backlog/verification.json):103items/91parent links, expected19Done/69Blocked/15InReview, no errors. Updated26existing Task bodies and #99/#100 with their slice allocation/scope. Old ignored Node launcher was unavailable; [observed environment fallback](evidence/ENG-REVIEW-20261216T095004490981Z/read-only-tracking-environment.json) used existing Node16 only for this read-only checker, without selecting it for application builds or installing tools. No application/deployment/SDK installation performed. All57application AC remain NOT RUN; #100 still OPEN. The SDK/docker/psql readiness observations/limitations are in the estimate assumptions.

## Historical estimate/search state before SRC-10

The following reports and missing-estimate/search-deferral statements describe their earlier versions. SRC-10 supersedes that pilot scope/estimate state; earlier outcomes/history remain intact.

## 16December2026 — estimate basis and search visibility

The40hours were calculated from the requested5days x8hours, and the equal daily rows allocated that capacity. No independent R0.1 slice-effort/velocity/confidence estimate exists; that gap is explicitly null in the model, not an invented forecast.22distinct referenced whole-parent tasks sum to38–97.5AI-hours, but include deferred work and do not estimate pilot slices. The five-day target is preserved without claiming feasibility.

The delivery plan now describes normalized parameterized PostgreSQL name/number substring search with proposed GIN/pg_trgm, combined filters/coherent results, and the distinct PostGIS proximity query. Text search/filters remain deferred under SRC-09; proximity remains included. Official PostgreSQL18/PostGIS references checked; no app query/DB benchmark executed.

[Scoped checks](evidence/ENG-REVIEW-20261216T091353961265Z/report.json): ENG-C03/C04/C05/C07 =4PASS/0FAIL/0NOT RUN. Verifies traceability, capacity/parent arithmetic, explicit unknown estimates, search-scope declarations, unchanged approved definitions and local links; not a release-feasibility test or application PASS. Existing #99/#100 review bodies updated; #100 still open. No implementation or scope change authorized.

## Schedule addendum — SRC-09 /15December2026

The requested first runnable-release deadline is5working days ×8hours =40scheduled hours after G3. The eight-hour assumption supersedes the earlier six-hour illustration. Existing bottom-up forecasts and all57mandatory AC remain unchanged; full-scope AI capacity is8–21days before nonoverlapped review/check/waits. The user confirmed the limited pilot: sign-in, categories, registration, map and proximity, with remaining product work later. Detailed boundaries/slices and deferred mandatory work are explicit; no implementation authorization or success claim is recorded. [Target and proposed daily allocation](Delivery-Plan.md#first-release-target--src-09-15december2026).

[Scoped schedule/document checks](evidence/ENG-REVIEW-20261215T083443056569Z/report.json): ENG-C03/C04/C05/C07 =4PASS,0FAIL,0NOT RUN; verifies unchanged traceability/approved definitions,8-hour/40-hour arithmetic and links. Other unchanged evidence below is reused; this is not a new full ten-check run or any application test/acceptance. #100 remains open.

## Current SRC-08 readiness review

[Full ten-check document review](evidence/ENG-REVIEW-20261214T120549351338Z/report.json): **10 PASS /0 FAIL /0 NOT RUN**, exit0. Checks cover formal OpenAPI3.1,23 declared API operations/auth/preconditions, unchanged57 approved AC and40 task links, separate AI/human/machine estimate arithmetic/DAG, unchanged actual prototype hashes, local links, seven Skills/38files/five verifier regressions, every task's mandatory technical dimensions/references, and pinned boundary/comparison artifact hashes. These are **document/fixture checks, not app/DB/security/load/visual acceptance**. G3/#100 remains PENDING; application AC remain NOT RUN.

The [negative task-spec control](evidence/ENG-REVIEW-20261214T120549351338Z/task-spec-negative-fixture.json) actually removed mandatory error/concurrency/transaction detail from one specification and observed rejection. It does not call that incomplete specification PASS. Earlier missing-validator NOT RUN/exit1 evidence below is retained, not overwritten.

### Findings corrected during this review

| Finding / classification | Correction and observed evidence |
|---|---|
| Incomplete engineering output: no full Oracle comparison, image provider decision, task methods or AI operating model | Completed [SRC-08 item matrix](G3-Readiness-Review.md), task register and AI-assisted plan; no business rules changed or application Tasks closed |
| Excess persisted search state / proposed design complexity | Removed QUERY_SNAPSHOT and two chunk/page endpoints; one complete response with queryId, count/array consistency and atomic list/map application.23 operations validate; real performance remains NOT RUN |
| Initial payload fixture used longitude/latitude object instead of contracted GeoJSON Point / review-tool fixture defect | [Initial byte report](evidence/query-payload-analysis-initial-invalid.json) and [observed rejection/retest](evidence/query-payload-fixture-review.json) retained, **invalid as contract evidence**. Corrected to type/coordinates; [final run](evidence/query-payload-analysis.json) schema-validates every item in all four10k/50k fixtures before measuring bytes. No application defect or latency PASS inferred |
| NumPy wheel download timed out/file-lock error in temporary source-review tooling / environment fault | No geometry PASS inferred from unavailable Python bindings. Installed Shapely wheel without dependencies and used its GEOS C API directly; [actual inspection](evidence/boundary-source/inspection.json) records GEOS3.13.1 and5limited topology/coverage sanity checks. Does not prove PostGIS/app execution or official metric accuracy |
| with/without-Skill evidence previously absent | Two authorized isolated task-spec sessions, frozen brief/rubric and raw outputs; [review](../process/evaluations/TaskSpec-Comparison-02/README.md). Limited textual differences, real74.006s/60s author intervals, no causal or billed-cost claim |

Runnable delivery remains the proposed post-G3 output. Production purchase, backup schedules/RPO/RTO/purge jobs are future operational advice, not new mandatory AC. All task methods use the selected proposals without fabricating backend team experience, source accuracy or future throughput. The source boundary's age, island coverage limits and licensing are disclosed for owner review.

Reproduce the current main check with Python plus openapi-spec-validator0.7.2/PyYAML and the unchanged valid prototype evidence pointer. Source inspection additionally uses the Windows Shapely2.1.2 wheel's GEOS DLLs; `scripts/review-query-payload.py` needs jsonschema and validates offline fixtures only. The dependency-only critical path is a forecast diagnostic, not measured velocity.

## Historical v0.1–v0.2.1 evidence (preserved)

The following sections describe the earlier package versions, including superseded person-day estimates and snapshot contracts. They do not describe the active v0.3 proposal.

**In Review, not approved.** Study authorized by SRC-05; no app code, migrations, real DB, basemap service, load test or deployment started. Engineering review does not finish any mandatory application criterion.

## Practical review findings

| Finding during authoring/review | Resulting correction / decision |
|---|---|
| Dated ASP.NET Skill calls .NET11 preview; current official policy lists it stable | Used current official support source; .NET10 remains a proposed LTS/maturity choice. Upstream vendored Skill not silently rewritten |
| Team experience/hosting not supplied; user requests sizing-based recommendation | Proposed a single modular application for50/10,000 growing250/50,000; company-fit and concurrency explicitly unknown, not fabricated |
| Raw-input length constraints could reject a valid trimmed name | Wire name fields now declare trim-first canonical bounds; server validation extensions documented, no false claim that generic JSON Schema implements trim |
| Structured read queries initially inherited mutation idempotency requirements | Read-only snapshot/nearby operations use CSRF/rate limits and no permanent mutation ledger; command idempotency retained |
| Repeated generic error schema made the contract harder to inspect | Shared Problem responses; read-only operations do not advertise irrelevant edit preconditions |
| Static/real geographic map and library/provider/boundary were easy to conflate | Separate choices and licensing/source/quality prerequisites in ED-03; real geography remains NOT RUN |
| Old gate labels still described engineering as blocked after dependency removal | Removed obsolete blocked labels on engineering items; generic live verifier checks declared rules from project index, with pagination beyond100 |

These are review corrections to proposed artifacts, not invented application Bugs or evidence that their mechanisms run correctly. The temporary documentation-authoring helper also had a syntax error, corrected before its output was accepted; it was a tooling fault, not a product defect. Historical successful document checks remain scoped to the inputs checked at that time, not blanket readiness.

## What was actually checked

- OpenAPI3.1 schema with `openapi-spec-validator==0.7.2` in an isolated ignored `dist/skill-tools` environment; no app dependency added.
- Declared API permissions/CSRF/ETag/idempotency and immutable DTO fields; **declaration checks, not live authorization tests**.
- Same40 delivery Task IDs and57 planned TC/AC links; all application cases NOT RUN and no application runs fabricated.
- Estimate sums52.75–90 person-days, cycle-free dependency graph and dependency-only critical-path arithmetic; schedule estimates are not measured throughput.
- Approved FR/BR/NFR/AC definition rows unchanged against prior reviewed commit; current stage metadata separately updated from SRC-05.
- Actual prototype hashes and local review links; seven Skills/38files and five verifier regressions.
- Actual GitHub inventory103, hierarchy91links, expected states19Done/69Blocked/15InReview, obsolete PD blocker removed, engineering approval open. This is workflow evidence, not stage approval.

Reports live in [evidence](evidence). The normal full review has8 artifact checks. An intentional negative execution using Python without the mandatory OpenAPI validator reports **0 PASS /0 FAIL /1 NOT RUN** and an **observed process exit1** in its `observed-process-outcome.json`. It does not count as a passed validator check; the supported isolated environment is used for the actual full run. The missing-dependency fault is not an API/application failure.

The [design review](../product-design/Design-Review.md) records37 GeoAssets UI checks +1 unrelated RoomBook specimen check and actual visual self-review; mandatory application AC remain NOT RUN. [RoomBook transfer](../process/evaluations/RoomBook-Transfer-01.md) includes a separate nongeographic planning artifact and mandatory-waiver example. That supports bounded reuse, not independent model quality or causal time/cost saving.

## Reproduce document/workflow checks

```text
python scripts/review-engineering-package.py
node scripts/verify-github-backlog.cjs --index docs/backlog/issue-index.json
```

First command needs Python3.10+ and openapi-spec-validator0.7.2; missing validator means NOT RUN/nonzero. It also reads the current real design-run pointer under ignored dist; another checkout must run the prototype harness or supply the actual matching run pointer. Node GitHub verifier uses authenticated `gh` with read permissions and current project mappings; no remote changes are made by the verifier. Runtime/API/library versions for future app implementation remain proposed until engineering approval. Spec validation, Skill integrity and workflow verification are different evidence types.

Measured intervals and missing resource data are in [Time Log](../tracking/Time-Log.csv) and [Skill Evaluations](../quality/Skill-Evaluations.csv). No isolated designer/reviewer hours, invoice/token counts or before/after productivity comparison is available. Timing of the combined AI activity is not human effort or cost.

**Owner review still needed:** engineering baseline and ED decisions, final visual review, and later real application verification/acceptance. An approved exception cannot complete a mandatory failed/unrun requirement; explicit BO scope decision with updated specifications/criteria/traceability is required to change scope.

## v0.1 historical recorded runs

- [Full eight-check artifact review](evidence/ENG-REVIEW-20261213T165114435283Z/report.json):8PASS /0FAIL /0NOT RUN.
- [Intentional missing-validator report](evidence/ENG-REVIEW-20261213T164919176790Z/report.json):0PASS /0FAIL /1NOT RUN; [observed exit1](evidence/ENG-REVIEW-20261213T164919176790Z/observed-process-outcome.json).
- [Current real GitHub verification](../backlog/verification.json): inventory/hierarchy/declared source-driven gate rules, not stage acceptance.

For future runs, the harness writes a new timestamped report and preserves previous outcomes. No report overwrites a failed or unrun result as PASS.

## v0.2 change review — SRC-06

React experience and frontend preference are now confirmed by the user. Earlier team-unknown findings above describe v0.1; C# experience, staffing and hosting remain unknown. Updated frontend direction, code/build ownership, same-origin SPA/API routing and cookie/CSRF policy, React state/cache/conflict/Leaflet lifecycle, test subcases and provisional estimate caveats. API paths/components and DB model remain unchanged; only OpenAPI info version/description identify the new review baseline. Earlier reports/source hashes remain historical, not renamed. Prototype/Skill sources were unchanged, so valid existing UI/packaging evidence is reused; no React build or application acceptance run exists.

### v0.2 actual verification

[Current eight-check specification review](evidence/ENG-REVIEW-20261214T073447009981Z/report.json): 8 PASS / 0 FAIL / 0 NOT RUN. This validates revised documents and declarations; no React build, API runtime or app security test executed. Comparing v0.1 and v0.2 OpenAPI paths/components confirms no API behavior/schema change, only info metadata. Existing prototype evidence remains valid for the unchanged HTML/JS sources and does not test React.

## v0.2.1 — scoped PostGIS rationale clarification

SRC-07 updates the architecture rationale and comparison: shared authoritative asset/location data and current spatial functions inside PostgreSQL/PostGIS avoid an additional GIS service-server component here. ArcGIS Enterprise can reference registered source data without copying. Basemap supply/licensing, backup/replicas/caches and provider-specific SQL/migration are explicitly distinct. Sources are OSGeo and official Esri documentation linked in Solution Design. This is a document clarification, not an executed topology/performance proof or a completed full ArcGIS/Oracle product evaluation. DB schema/API payloads and behavior, approved BA definitions, Task IDs/estimates and stage approvals remain unchanged. Reuse unchanged earlier contract/prototype/Skill evidence; validate the changed document links and tracking separately.

[Scoped v0.2.1 document check](evidence/ENG-REVIEW-20261214T094004938503Z/report.json): ENG-C03/C05/C07 =3PASS /0FAIL /0NOT RUN. This selected run checks planned traceability, unchanged approved definitions and links; it does not claim execution of the other five checks, app tests or GIS service benchmarks.

### Current GitHub verification and source preservation

[Live verification](../backlog/verification.json):103issues/project items,91native parent-child links,19Done/69Blocked/15InReview, no errors; all40delivery tasks link their own current technical specification. #100 remains open; #97 is parallel. The original SRC-08 attachment was compared byte-for-byte with its stored source. Current full review records exact input hashes for the technical baseline. No new application tasks or approvals invented.

The [invalid-check-selection invocation](evidence/invalid-check-selection.json) returned observed exit2 and no PASS claim. Unknown requested checks cannot produce an empty successful run. No report from that invocation was relabelled as a full review.
