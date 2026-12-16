# GeoAssets — AI-assisted delivery and quality plan v0.3

**Plan only; Implementation BLOCKED by G3 #100.** [SRC-08](../sources/Client-G3-Readiness-Direction.md) requests completion of this study. The current plan replaces traditional fullstack/QA staffing scenarios; those remain historical at [v0.2.1](https://github.com/Xsamii/geoassets/blob/1934c27658917799c8f867ce5531983a40f9fb3a/docs/engineering/Delivery-Plan.md). The correct source commit is recorded in Estimate-Model.json; old values are estimates, not measured no-AI controls.

## 1. Operating model and sequence

One AI authoring lane coordinated by the project lead is the default. Human participation concentrates on engineering approval, security/transaction/license review, independent expectations, visual/device/UAT and final delivery authorization. No dedicated fullstack/QA headcount is assumed. The limited comparison-session permission does not authorize parallel application agents. A future explicitly authorized extra agent can own a bounded separate area, but the forecast does not rely on it.

| Batch | Existing work and concrete output | Exit / dependency |
|---|---|---|
| B0 | #99 updated study; #100 owner review | Approved exact G3 baseline before any scaffold/application/test implementation |
| B1 calibration | T-09-02-01 test environment/runnable conventions → T-01-01-01 sign-in → T-03-01-01 categories → T-05-01-01 geography → T-02-01-01 registration | Run actual integration/browser checks and respective companion QA tasks; calibrate after3–5 accepted task results. A base asset slice does not close full F02 before proximity/photo/failure integration |
| B2 asset integrity | T-01-02/03 user lifecycle/last-admin, T-02-02/03 edit/photo/deletion; F08 language/date integrated from earliest screens | Real unique/FK/lock/ETag/authorization/photo failures and retests; no mock evidence for DB guarantees |
| B3 complete browse | F04 search/shared filters → F05 map/list/details, F06 proximity/recheck | Complete same-result list/map, licensed real-map review and independent10m fixtures; zero/overlap/outage/stale paths |
| B4 final integrity | F07 indicators; T-09-01 common interruption/retry/conflict state machine | No unknown-outcome duplicates, lost update, deleted resurrection or withdrawn-permission write |
| B5 measured release | T-09-03-02 both size scenarios → T-09-02-02 cross-feature quality/handover | All mandatory observed evidence and fixed/retested blockers; owner visual/UAT/delivery decisions, identifiable runnable artifact |

The [40 task specifications](Task-Specifications.md) and [CSV dependency graph](Task-Plan.csv) are authoritative for individual order; batch headings do not override their edges. Foundation/photo/quality tasks have internal reviewable slices, no duplicate Stories/Tasks. QA tasks remain separate existing evidence work. A task is complete only for its mapped deliverable; its parent Feature waits for every required integrated behaviour.

### First-release target — SRC-09 /15December2026

**R0.1: first runnable limited pilot, targeted for the end of5working days ×8hours =40scheduled hours.** The user confirmed the limited first-release direction: sign-in, categories, asset registration, map and proximity; remaining product work follows. [Source and scope confirmation](../sources/Client-First-Release-Target.md). Day1 starts only after explicit G3 approval and an available agreed execution environment. No calendar date or working-week pattern is assumed.

R0.1 is an application increment, not another synthetic prototype, a documentation release, the full approved system or Production procurement. Keep a single coordinated AI lane; limited evaluation-agent permission does not authorize application subagents. Every8-hour slot includes required review, machine checks, integration, fix/retest and packaging work; do not silently add those after Day5. Overlap independent checks/work only when no dependency waits on their result. Human reviewer availability is an explicit assumption.

| Working day | Scheduled hours | Reviewable result / current parent work |
|---|---:|---|
| Day1 |8 | Runnable frontend/API/PostGIS foundation; sign-in/session/direct role denial; Arabic/English shell and actual checks. T-09-02-01, T-01-01-01/02, T-08-01-01 slices |
| Day2 |8 | Bilingual category create/edit; valid Saudi point; atomic asset registration without photos; validation tests and capacity checkpoint. T-03-01-01/02, T-05-01-01, T-02-01-01/02, T-08-02-01 slices |
| Day3 |8 | Real map/list/details/status legend and co-located selection;≤10m warning/explicit continuation; authoritative save-time check and lost-response safety. T-05-02-01/02, T-06-01-01/02, T-09-01-01 slices |
| Day4 |8 | Integrated candidate; real authorization/geography/proximity/idempotency/concurrency/browser regressions; fix/retest and freeze. T-05-01-02, T-09-01-02, T-08-01-02, T-08-02-02, T-09-02-02 slices |
| Day5 |8 | Required R0.1 regression/performance/device evidence, corrections/retests, human go/no-go; runnable artifact/setup/checksum. T-09-02-02, T-09-03-01/02 slices |
| **Total** | **40** | **Deadline allocation, not measured throughput or a new40-task estimate** |

**How40hours was obtained — clarification16December2026:**5requested working days ×8hours/day =40available scheduled hours. The five equal8-hour rows are a proposed allocation of that available window; they were not calculated by summing independently estimated R0.1 slices. There is currently **no independent bottom-up R0.1 effort forecast** or measured application-delivery velocity. The full40-task forecast is64–167.5AI-hours, and the22distinct parent Tasks referenced by the pilot plan total38–97.5AI-hours for their **whole** scope; both include work outside this pilot and neither establishes its duration. A partial-task share cannot be inferred by dividing those numbers. The estimate model explicitly leaves the pilot effort forecast/confidence unknown. Documentation checks verify arithmetic/references, not five-day feasibility. Keep the five-day target, then estimate the actual slices and refine with observed approved implementation before representing it as a supported completion forecast.

**Where search fits:** text search by asset name/number and the complete filter workflow are deferred from R0.1 under SRC-09; Day3 currently includes geographic proximity lookup. The following table states both methods explicitly, with no new scope decision.

| Search capability | Method and requirements | R0.1 / traceability |
|---|---|---|
| Asset name/number | React sends `q` to `POST /api/v1/asset-queries`; API performs approved search-only normalization and parameterized literal substring matching in PostgreSQL. `search_name LIKE @pattern OR search_number LIKE @pattern`, where the parameter contains escaped normalized text surrounded by `%`; original fields remain intact. GIN/`gin_trgm_ops` indexes on the derived columns are the proposed acceleration | Deferred; FR-19, AC-24/25/26/41, T-04-01-01/02 |
| Combined filters and coherent results | Name/number OR is grouped, then AND category/condition/Riyadh date range; one complete minimal response with queryId feeds list and map atomically. Exclude soft-deleted rows; no viewport-only results or silent cap | Deferred; FR-20/21/33, AC-27/28/41, T-04-02-01/02 |
| Nearby assets while registering | PostGIS `ST_DWithin` on WGS84 `geography` with10.0metres inclusive and spheroid measurement, supported by a GiST location index. Same category/nondeleted rows only; out_of_service is included. Preview plus authoritative save-time recheck; explicit warning/continue; required-check failure blocks save | Included, Day3; FR-26/28, AC-30/31/33/44, T-06-01-01/02 |

Normalization preserves original data: English lowercase; أ/إ/آ→ا، ى→ي، ة→ه; remove approved Arabic diacritics/tatweel. Apply the same rule to `q` and derived search fields, never to category uniqueness. An empty search adds no condition; `%`, `_` and backslash typed by a user remain literals. These requirements do not introduce fuzzy ranking or automatic correction. Short/non-trigram patterns may require broad index/table scanning; do not impose a new minimum query length to hide that. Actual10k/50k query plans and complete-response latency must be measured after G3. [Data specification](Data-Model.md#3-القراءة-والتاريخ-والبحث), [task method](Task-Specifications.md#t-04-01-01), [OpenAPI](openapi.json), [PostgreSQL18 index behaviour](https://www.postgresql.org/docs/18/pgtrgm.html#PGTRGM-INDEX), [PostGIS distance units/index use](https://postgis.net/docs/ST_DWithin.html).

**Detailed first-release boundary for G3 review:** secure sign-in/logout and role-protected access; category Arabic/English creation/editing; asset name/category/condition/notes/point registration with immutable server number/time, without the photo workflow; complete unfiltered map/list/detail browse with clear status text/legend and reachable co-located assets; real Saudi boundary admission and same-category/nondeleted inclusive10m warning with explicit continuation. The exposed screens support Arabic/English and the applicable Gregorian/Riyadh presentation. Controlled first-administrator provisioning retains the proposed security policy; viewer-role tests use isolated fixtures, not a new default credential or public account-registration route.

**Later work, explicitly still open:** account-management/password-reset UI and full admin lifecycle; photo upload/replace/remove; asset edit/delete and edit-time proximity; category deletion; full normalized search/date/category/status filters; global indicators; remaining complete-product compatibility/growth/acceptance coverage. No date for the complete product is promised from this five-day target. This is delivery phasing, not deletion of approved BA/DR/AC. A narrower first delivery does not mark its deferred mandatory scope PASS or complete.

R0.1 exposes only implemented, verified operations. Full future API routes/forms are not made usable merely because OpenAPI already specifies them; unsupported writes/uploads/filter options must be clearly unavailable/rejected, never silently ignored. Hidden buttons alone do not enforce server access. Map outage keeps the implemented list/details available; required boundary/proximity outage blocks save. Actor/live role, CSRF, row/unique/FK constraints, stable operation keys and atomic outcomes are prerequisites of exposed writes, not optional later polish.

Existing Task references above mean **technical slices**, not promises that their full40-task dependencies or full TC sets are complete by that day. For example, unfiltered browse does not complete the shared-filter Task; no-photo creation does not complete photo acceptance; a performance run on R0.1 routes does not complete all full-product performance coverage. Do not bypass the existing DAG to mark a parent Done. A release slice is integrated only after its own critical prerequisites/independent tests pass; parent Tasks/Stories/Features stay incomplete until all their original scope/dependencies are satisfied.

| Required R0.1 evidence | Existing AC/TC parent references; verify applicable subcases, not automatic whole-AC completion |
|---|---|
| Sign-in and direct authorization | AC/TC-01/02/07/08/09/56: credentials, roles, protected API/photo-equivalent access as exposed, live account checks, no signup |
| Categories and no-photo registration | AC/TC-10/11/12/13/14/20/21/56: bounds, immutable IDs/time, FK/unique races and bilingual labels |
| Real map/location and proximity | AC/TC-28/29/30/31/33/42/44/52: complete unfiltered set, overlap discovery, inside/on/outside/island fixtures,9.9/10/10.1m, warning/continue and true outage |
| Safe creation/retry and language/date | AC/TC-36/37/38/39/46/47/48/54: exposed text/direction/preference, Riyadh date, lost-response retry, no duplicated asset, sanitized logs |
| Runnable handover and relevant quality | AC/TC-49/50/51/52/53/55/57: applicable pilot routes/quality conditions, declared nonapplicable filtering routes remain deferred; observed size scenarios do not substitute for full-product acceptance |

Record executable release subcase IDs under existing TC parents; list covered/deferred subcases explicitly. Shared whole AC remains unmet until all required subcases across releases pass. Current application results remain NOT RUN. No new business AC, waiver or automatic release approval is invented.

**Feasibility and checkpoints:** the40-hour target is aggressive and unvalidated. The64–167.5AI-hour full-product forecast is preserved; the requested8-hour day gives8–21capacity days for that larger scope before nonoverlapped review/check/waits. Reusing parts of a parent task does not prove a proportional reduction. Measure actual work immediately; recalibrate after the first3–5actually verified task results when available. At the end of Day2, report the remaining gap against40hours; do not wait for Day5 or silently shrink the selected pilot. Day4 freezes a viable candidate, not an incomplete requirement as Done. Day5 releases only with the required R0.1 evidence and human go/no-go; if a mandatory check is failed/unrun, report the missed target/blockers and preserve the failed result. No guaranteed date, causal speedup or fictitious extra AI capacity.

## 2. What AI and humans do

| Work | AI / automation | Human decision or review |
|---|---|---|
| Before a task | Read approved contract, task method/constraints and independent TC examples; inspect source; select relevant pinned Skills | Resolve real scope changes; no repeated approval of already authorized work |
| Implementation after G3 | Draft focused code/migrations/UI and meaningful tests; reuse design tokens and standard framework facilities; inspect diff | Review auth/SQL/transactions/idempotency/image handling/secrets and migration consequences |
| Verification | Run actual format/type/build/unit, real PostGIS/API integration and browser checks; record command/environment/artifact/results | Check expectations independently; real visual/device/UAT judgement cannot be an AI PASS claim |
| Defect cycle | Link failed run → bug → limited fix SHA → exact regression + impacted cases → retest; preserve old failure and reopen readiness | Approve a business scope change when required; an exception alone never completes a failed mandatory item |
| Handover | Assemble immutable runnable artifact/checksum, reviewed migrations/settings examples, operating guidance, traceability and known findings | Explicit acceptance/delivery authorization; no purchased Production infrastructure assumed |

Specifications reduce guesswork by supplying decisions before authoring, but do not guarantee less rework. Read only task-relevant guidance, not every Skill. [Reusable task method](../process/TASK-TECHNICAL-SPEC.md) extends the existing adapter rather than adding a Skill per phase. Existing TDD/debugging/verification guidance is conditional on the authorized work. Generated checks must use independent business fixtures and real boundaries, not mirror implementation.

Safe overlap after contracts stabilize: i18n/tokens and a backend query in distinct files; QA fixture preparation while a service is authored; machine CI while the next independent specification is reviewed. Serialize shared migrations, Identity/session policy, operation ledger and shared filter-contract changes. One owner per file/change; integrate sequentially and rerun affected checks. Concurrent write correctness is tested with isolated DB connections, not simultaneous uncoordinated agent edits.

## 3. Bottom-up forecast and calibration

The [machine-readable model](Estimate-Model.json) derives from every [Task-Plan](Task-Plan.csv) row. All ranges are **unmeasured forecasts**, not actual time/cost or a productivity discount from the old52.75–90person-days.

| Dimension |40-task total | Meaning and limits |
|---|---:|---|
| AI elapsed authoring/reasoning/tool work |64–167.5hours | One lane; short tool waits included; task-specific complexity and one bounded correction/retest cycle. Long machine check runtime below is separate |
| Human active review/decisions |18–41.25hours | Across all tasks; not a full-time QA allocation or already recorded effort |
| Machine verification runtime |15–60hours | Forecast for actual builds/DB/browser/load work, can overlap AI/human; no existing runtime benchmark |
| Approval/device/environment/queue waiting |Unknown | Report explicitly; do not count chat gaps as human work |

Do not add these three dimensions and call the result a calendar date. Sequential AI capacity bound is64–167.5hours of that lane; the eight-hour workday requested in SRC-09 gives about8–21working days before external waits and nonoverlapped review/checks. This is a capacity scenario, not a delivery commitment or validated agent throughput. The earlier six-hour illustrative assumption is superseded by [SRC-09](../sources/Client-First-Release-Target.md). Eight-hour availability is a planning assumption, not an observed eight-hour daily session. Wide ranges reflect unknown backend maintenance skills, tooling, map/browser constraints and actual failure rate.

Dependency-only AI longest path is23.5hours at low estimates and56.5hours at high estimates, **assuming otherwise unlimited lanes**. It is a dependency diagnostic, not the one-lane delivery forecast. Exact two paths are in Estimate-Model.json. The shared chain is foundation → sign-in → categories → boundary → assets; subsequent longest branches differ (photo/proximity/retry versus search/map/load), then final quality. No resource schedule pretends multiple agents or humans are already available.

After the first3–5 implemented, reviewed and verified task results in B1: record actual start/end/tool wait, human active minutes if supplied, machine runtime, defect/correction/retest counts and queues; distinguish active effort from elapsed intervals. Compare accepted completion to that task's forecast, inspect reasons for misses, update remaining per-task ranges and critical paths, preserve version/history. If an environment check is missing, that task is not a calibration success. No percentage savings, causal Skill efficiency or currency/token estimate without reliable usage/invoice/rate evidence.

## 4. Test design and traceability

[Test-Cases.csv](Test-Cases.csv) contains57 mandatory logical cases TC-01–TC-57 tied to AC-01–AC-57 and existing Stories/Tasks. Each logical case has boundary/negative/concurrent subcases from the approved AC; it is not one happy-path assertion. Test definitions are **NOT RUN**. During implementation, executable subcase IDs inherit the TC parent; do not mark an AC PASS until every required subcase and relevant integration path passes. Existing application [coverage](../quality/Acceptance-Coverage.csv) and [run ledger](../quality/Test-Runs.csv) remain the source of actual application outcomes.

| Layer | Meaningful evidence required |
|---|---|
| Unit | Independent search-normalization examples per Arabic group; literal wildcard handling; Unicode scalar boundaries; Riyadh date conversion; no tests that only assert the implementation helper calls itself |
| DB/API integration | Actual PostgreSQL/PostGIS test instance with reviewed migrations; real unique/FK transactions, two-connection barriers for last admin/category deletion/ID races; stale updates and deletion; duplicate command in parallel; fail after commit and before response. In-memory SQLite or mocks cannot substitute |
| Spatial | G3-selected boundary checksum/version; independent inside/on/outside fixtures including coastal/island areas; independently generated9.9/10/10.1m pairs and another category/deleted/self, no rounding tolerance added to business threshold |
| Security | Unauthenticated/direct viewer requests across every endpoint/photo/operation; stopped/changed-role sessions on next request; write racing revocation; CSRF, mass assignment, tampered IDs/ETags/confirmation/key reuse, image content/type/decode limits, password reset/recovery/no secret logs |
| Browser | Actual app with real API/DB; Arabic/English desktop/mobile journeys; photo failure keep/remove, unknown outcome, stale/latest review, keyboard/modal focus, cluster/co-located asset discovery, complete map/list set and global indicators |
| Manual visual/device | Screenshots alone are insufficient; reviewer signs visual result separately. Real map pan/zoom/tap/popups, readable labels, touch vs page scroll, poor connection, at least actual Android Chrome and iPhone Safari when available; not declared PASS from Edge emulation |
| Runnable handover / operations | Review runnable setup, bootstrap/last-admin recovery, key persistence, migration/rollback and bounded backup/restore/retention guidance under AC-53/57. A future restore rehearsal has its own actual evidence; no production RPO/RTO or executed daily backup service is added as a mandatory business gate |

CI proposal after approval: format/static analysis + unit + OpenAPI compatibility; isolated ephemeral PostgreSQL/PostGIS integration; Playwright Chromium/Firefox/WebKit tests; dependency/license/secret scan; build immutable artifact with SHA. Required supported-device/browser and visual/UAT checks keep their own evidence; emulation cannot stand in for an unavailable physical check. Advisory production operations do not become new mandatory AC. A missing browser/DB or skipped job reports NOT RUN/BLOCKED and fails readiness for the affected mandatory scope. Current prototype harness remains a design tool, not this future suite.

## 5. Performance measurement proposal ED-09

Must be reviewed before testing, and changed by an explicit measurement decision with effect recorded. Requirements remain <=3s pages and<=2s search/filter at50 accounts/10,000 assets; growth250/50,000 is measured/documented, not assigned the same threshold automatically.

- Record exact app/artifact/DB/PostGIS/browser/device versions, hardware, server region, selected OSM interactive provider and local load-test tile fixture, independent network measurements and dataset seed. Proposed conditions below are concrete G3 review parameters, not additional business targets. Suggested server sizing is in Solution Design; suggested client profile is a mid-range laptop and actual mid-range phone, stable20Mbps down/5up, RTT80ms. These are assumptions, not field measurements.
- Primary proposed concurrent load:10 active sessions (8viewer/2admin) from50 accounts; separate stress sensitivity at25/50 active sessions. Growth:250 accounts with25active, plus50active sensitivity. Do not rename50accounts to50concurrent or use lower concurrency silently to get a pass; BO approves actual conditions.
- Navigation timer starts at user navigation and ends when page content, the default visible real basemap and initial asset result/markers are usable, **including third-party tile time** and requested first-detail photo where relevant. Also report shell/API/tile/photo timings separately; fast shell cannot hide a map missing after3s. A tile outage exercises failure UX and is not a successful page-latency sample.
- Search timer starts at Apply and ends when matching list and the complete matching map dataset/representative clusters are available and marker/result selection works. Full-response parse and usable complete-result rendering matter; first-page-only or blank filtered map is not completion. Use unfiltered/zero/few/many results and independent Arabic/date/category scenarios. Map has no viewport-only scope substitute.
- Run cold and warm cache separately; suggested30 measured navigation/search observations per required route/profile,5-minute warmup and15-minute mixed read/write run against local test tiles, plus normal interactive real-provider samples without automated pan/bulk requests; report every raw sample, min/p50/p95/max/errors. **Proposed strict gate:** every measured mandatory-scenario sample satisfies the respective bound, with zero incorrect results; p95 alone cannot override a >limit mandatory sample. If BO adopts a statistical definition, record that explicit clarification and update specification/traceability; no test-report waiver supplies it.
- Suggested synthetic distribution:3conditions, categories includingzero/deleted-only, Arabic/English names, exact co-located points, two date edges,20%photos with1MB typical and cases at5MB limit. Those are workload fixtures, not measured real utilization; add image-heavy sensitivity and report it separately. Growth fixtures use the same distribution plus50,000-assets complete-map query.
- If mandatory baseline fails: create bug/bottleneck evidence, profile SQL payload/render/tile cost, fix/retest; consider query/indices/serialization/clustering optimization or approved library/provider change. Do not silently cap results, exclude tiles, relax threshold, or mark partial loading PASS. Measurement plan approval does not itself mean performance passed.


## 6. Tracking, defects and release

Trace source/decision → Feature/Epic/Story/Task → FR/BR/AC → planned TC/subcase → actual run/environment → bug → fix SHA → retest. Update the same GitHub items with specification links and evidence as work changes; a plan link does not change application state to Done. Failed mandatory checks preserve failure, block the affected completion and reopen affected parent readiness. Design/tool/environment faults retain their separate classification.

Actual app release requires approved G3, mandatory AC observed in the relevant environment, blocking defects fixed/retested, required visual/UAT/device review, reviewed runnable artifact/migrations/setup guidance and delivery authorization. AC53 remains a review of operations recommendations; future RPO/RTO/retention subscriptions are not new business gates. Documentation review releases are separately named and cannot certify application acceptance.

For the SRC-09 **R0.1 limited increment**, G3 must explicitly identify its release boundary and required TC subcases. Required R0.1 checks and delivery authorization still apply; deferred mandatory full-product AC stay unmet and prevent a full-product completion claim. A pilot label cannot waive any failed/unrun mandatory check of its selected scope. Full-product release retains every original mandatory requirement and its complete evidence obligation.

An approved exception cannot make an unrun/failed mandatory requirement PASS or Done. Only a clear Business Owner scope decision with changed specifications/AC/traceability can change its mandatory scope; preserve the original result/history. Check live GitHub hierarchy/blockers/status against its source policy. [Bounded with/without-Skill comparison](../process/evaluations/TaskSpec-Comparison-02/README.md) and [time log](../tracking/Time-Log.csv) report observed evidence and unavailable values honestly.
