# GeoAssets — AI-assisted delivery and quality plan v0.3

**Execution authorization — SRC-13 / 20 December 2026:** G3 is explicitly approved and the user authorizes local Claude Code to implement R0.1 including search, using this plan and existing Skills, without remote control. [Source](../sources/Client-G3-Approval-and-Claude-Implementation.md), [progress](../implementation/Progress.md). Earlier pending-G3/no-application-agent statements below are planning history. Existing release boundaries, dependency graph, forecasts and required checks are unchanged; the 16-hour target remains unsupported. Visual/UAT/release decisions are separate.

**Plan only; Implementation BLOCKED by G3 #100.** [SRC-08](../sources/Client-G3-Readiness-Direction.md) requests completion of this study. The current plan replaces traditional fullstack/QA staffing scenarios; those remain historical at [v0.2.1](https://github.com/Xsamii/geoassets/blob/1934c27658917799c8f867ce5531983a40f9fb3a/docs/engineering/Delivery-Plan.md). The correct source commit is recorded in Estimate-Model.json; old values are estimates, not measured no-AI controls.


**Latest requested target — SRC-12 /16December2026:16working hours (2x8-hour days), superseding the earlier40-hour request.** Same R0.1 scope/search/checks remain. [Source/interpretation](../sources/Client-R01-Sixteen-Hour-Target.md). Re-evaluating existing schedules leaves the two-agent central forecast at31.75elapsed hours/55total activities, a15.75-hour gap. No published one/two/three-agent low/central/high witness fits16. Even the central phase graph's dependency-only bound with zero extra coordination and no resource contention is22.75hours, so adding agents alone cannot meet16 under these inputs. Status: **NOT SUPPORTED BY CURRENT ESTIMATE**;16is a requested target, not an approved completion forecast.

The resource/effort inputs,51-hour baseline, source ownership, all tests/fix/review budgets and actual phase CSV remain unchanged. The calculator re-targets existing witnesses rather than scaling their durations. If total means aggregated activity hours, the same55-hour two-agent estimate also exceeds16. External waits remain unknown; no scope/test cut, actual implementation/agents or G3 approval inferred. Earlier40-hour tables/positive margins below are historical comparisons, not the current capacity.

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

SRC-09 requested a limited first runnable release in5working days ×8hours =40scheduled hours after G3. **SRC-10 now explicitly includes search by asset name/number and requests a bottom-up release estimate.** Full combined category/status/date filters and all other listed later work remain deferred. [Scope/estimate instruction](../sources/Client-R01-Estimate-and-Search.md).

The40hours are the requested capacity, not the output of the new estimate. The old five equal-day allocation is superseded as a completion forecast and retained in Git/history and `requestedTimeboxSlots` in the model. Independently estimated release demand is **51serialized hours**, or **49.5elapsed hours with conditional overlap**; low/high judgement scenarios are35/79hours.40hours is not sufficient for the expected scope, and a shorter target is not recommended. For the single-lane SRC-10 baseline, plan seven working days at up to8hours/day; the separate SRC-11 parallel scenario below is a proposed alternative, not actual implementation or a delivery guarantee. A calendar start date/working-week pattern and external wait durations remain unspecified.

The SRC-10 baseline uses one coordinated AI lane and available human review; SRC-11 compares proposed multi-agent arrangements without starting them. Implementation remains blocked by explicit G3 approval. The forecast includes ordinary setup, local/cross-feature tests, one bounded correction/retest cycle, required human review and runnable handover. Required test failures/unrun cases cannot be waived to meet a date.

### Parallel-agent scenario — SRC-11 /16December2026

**SRC-12 supersedes the target with16hours.** The following40-hour margins and recommendation describe the earlier benchmark only; see the latest diagnostic at the top. Durations/scope/checks are preserved.

**Under the same uncalibrated hour inputs, two total AI agents produce a feasible modeled31.75working-hour schedule for the same R0.1 scope including name/asset-number search.** Keep the40-hour/five-day timebox:8.25hours remain as margin. The high scenario is about49.3hours, so this is conditional feasibility, not a guarantee or measured throughput. [User instruction](../sources/Client-R01-Parallel-Scenario.md), [phase/resource schedule CSV](R0.1-Parallel-Schedule.csv), [structured inputs/results](Estimate-Model.json). No application agents/worktrees or application implementation/acceptance tests have actually been started by this calculation; G3 remains pending.

The prior49.5-hour single-lane estimate remains a historical scheduling reference. At the old whole-package granularity, even unlimited workers face a45.5-hour dependency lower bound. Reaching40 therefore needs a defensible refinement: author client code and independent test cases against frozen contracts while server implementation progresses, then wait for real source/runtime/merge prerequisites before executing and accepting checks. This changes scheduling granularity, not scope or test coverage. A **one-agent control with the same refined protocol** is included, so improvements from better scheduling are not all attributed to additional agents. It is modeled at41.5hours with the same51hours of activity.

| Resource arrangement | Total activities incl coordination, central | Modeled elapsed central | Margin to40h | Low–high elapsed scenarios |
|---|---:|---:|---:|---:|
| 1agent, refined human/CI pipeline | 51h | 41.5h | -1.5h | 28.6–64.3h |
| 2agents: backend + frontend/QA/integration | 55h | 31.75h | 8.25h | 22.2–49.3h |
| 3agents: backend + frontend + QA/integrator | 57h | 33h | 7h | 23.1–50.9h |
| 3agents: core/coordinator + frontend/QA + geography/query | 57h | 32h | 8h | 23.1–49.6h |

These are feasible heuristic schedule witnesses, not proven optimal schedules or statistical confidence intervals.140fixed seeded priority dispatches were tried for each scenario; every published central phase assignment is available in the CSV. A three-agent arrangement did not show a material gain here because core ownership, a shared checker, human review and merge gates remain bottlenecks while coordination increases. This does not prove that three agents are universally slower; actual implementation observations may justify a different assignment.

**Preserved effort/coverage:**21.75h implementation +15.75h test authoring/setup/run/result assessment +8h bounded fix/retest +5.5h human review =51h in every central resource scenario. Two agents add4h coordination/integration, making55h of total scheduled activities; they do not turn the workload into25.5h or remove any search/security/geography/device check. The old1.5h overlap credit is **not** subtracted again. Resource occupancy (e.g. a fix holding both its author and checker) is not added twice to activity totals. Low/high cases preserve each original work package's35/79aggregate scenarios and rescale its phases; coordination also varies. Tokens/cost/observed speedup remain unavailable.

| Two-agent additional activity | Forecast hours |
|---|---:|
| Freeze contract and file ownership |0.5 |
| Isolated branch/worktree/test DB preparation |0.5 |
| Auth/API-client handoff check |0.5 |
| Query/map/search contract handoff check |0.5 |
| Serialize reviewed core merge/integration |0.75 |
| Serialize reviewed client/query merge/integration |0.75 |
| Merge-induced correction and extra retest allowance |0.5 |
| **Total** | **4** |

**Two-agent ownership, counting the coordinator inside the two:**

- Agent1 owns backend schema/migrations/DbContext, auth/session policy, ledger/transactions, geographic/query services and backend entrypoint. One writer for shared invariants; no simultaneous migrations/auth/ledger edits by two agents.
- Agent2 owns frontend routes/components/map/query state, independent TC-based test authoring/assessment, CI and serialized integration coordination. Test fixtures follow approved expectations and human review; the same author writing UI/tests does not establish independent quality by itself.
- One human reviewer retains the5.5active-hour central budget, including required security/visual/device/acceptance decisions. Model capacity is **one reviewer**, never simultaneous reviews by imaginary people. Waiting for the reviewer is unknown; availability during the working window is required.
- One isolated automated check resource runs at a time. Builds/tests use immutable branch/candidate snapshots and isolated DB/fixtures; actual concurrent-DB race tests still run their required controlled connections within that check. Development mocks/fixtures never establish integrated API/PostGIS acceptance.

Frontend/test-source authoring can proceed after contract freeze before server endpoints are ready. A real test-run node still waits for implemented own sources, earlier component fix/review gates and its required handoff/merge gates. Final combined regression waits for all12functional packages, load waits for regression plus extra merge retest, and runnable-artifact checks/release review remain last. Parent Tasks/Stories/Features and deferred mandatory product AC cannot be completed from an agent's branch result or a schedule label.

| Time window, working hours | Main forecast work/milestone |
|---|---|
| Day1:0–8 | Freeze ownership/contracts; foundation/schema/auth work; frontend and TC preparation in parallel; actual checks only as prerequisites become ready |
| Day2:8–16 | Ledger/category/location/proximity and client flows; local actual checks/fixes and one-person reviews/handoffs |
| Day3:16–24 | Complete registration/map/name-number search, locale/error composition and reviewed merges; required checks remain in the schedule |
| Day4:24–31.75 | Finish cross-feature/security/device review, merged-candidate regression/retest, both size/load scenarios and runnable handover/go-no-go |
| Day4 remainder +Day5:31.75–40 |8.25h timebox margin for observed rework, review/environment delay; not waived scope or evidence of guaranteed completion |

The CSV contains the actual modeled start/end of every phase/job; broad day descriptions above are explanatory windows, not a second conflicting forecast. Time is counted in working hours and paused outside the8-hour day; no24-hour agent/CI throughput assumed. Setup/SDK/PostGIS/network/device readiness is still unverified as documented in the baseline; extraordinary delays and repeated failures may exceed the margin. Stop and reforecast if source integration, real checks or human availability invalidate assumptions. Compare actual phase/fix/coordination data after the first verified units rather than assuming linear scaling or multiplying sessions to hide a critical-path failure.

**Recommendation:** use the two-agent arrangement as the least complex modeled option with central margin under40hours; retain the40-hour target and all scope/checks. Do not promise the high scenario fits, reduce the committed target to31.75, or claim a financial saving. Explicit G3 approval and authorization of actual application work remain required; this scenario is a planning proposal.

### Detailed R0.1 estimate — SRC-10 /16December2026

**Name/asset-number search is now included by the user.** [Source](../sources/Client-R01-Estimate-and-Search.md). The40-hour requested target is unchanged; the following estimate is independently sized for actual R0.1 work, not obtained by reducing full-parent forecasts. [Per-existing-Task CSV](R0.1-Task-Estimates.csv) has26parent Tasks; the15release work packages below are technical slices under those same items, not new GitHub Tasks. [Structured inputs/allocation/DAG](Estimate-Model.json).

All values are **forecast hours**, not measured productivity, tokens/cost or a contractual confidence interval. Quarter-hour values permit arithmetic, not accuracy claims. Implementation includes API/React/DB integration for the package; testing includes independent case authoring/setup and blocking real check runtime; repair includes one bounded fix/retest cycle; review is human active review. Machine runtime is included once in test hours. These phases are serialized in the51-hour base; external review/device/download/admin waits are unknown and can add time.

| Release slice | Work | Implementation | Tests/run | Fix/retest | Human review | Expected total | Low–high scenario |
|---|---|---:|---:|---:|---:|---:|---:|
| R01-01 | التجهيز وبيئة الاختبار | 2 | 0.75 | 0.5 | 0.25 | 3.5 | 2.5–5 |
| R01-02 | الجداول والقيود والمهاجرات | 1.5 | 1 | 0.5 | 0.5 | 3.5 | 2.5–5.5 |
| R01-03 | الدخول والجلسات والصلاحيات | 2.5 | 1.25 | 0.75 | 0.5 | 5 | 3.5–8 |
| R01-04 | إنشاء التصنيفات وتعديلها | 1.25 | 0.75 | 0.25 | 0.25 | 2.5 | 1.75–4 |
| R01-05 | تسجيل الأصل دون صور | 2 | 1 | 0.5 | 0.5 | 4 | 3–6 |
| R01-06 | اختيار الموقع وحدود المملكة | 1.5 | 1 | 0.5 | 0.25 | 3.25 | 2–5 |
| R01-07 | فحص التقارب والتحذير | 2 | 1.25 | 0.75 | 0.5 | 4.5 | 3–7 |
| R01-08 | منع تكرار الحفظ ونتيجته المجهولة | 2 | 1 | 0.75 | 0.5 | 4.25 | 3–6.5 |
| R01-09 | القائمة والخريطة والتفاصيل | 2 | 1 | 0.5 | 0.5 | 4 | 3–6 |
| R01-10 | البحث بالاسم ورقم الأصل | 1.25 | 1 | 0.5 | 0.25 | 3 | 2–4.5 |
| R01-11 | العربية والإنجليزية والتاريخ | 1 | 0.75 | 0.25 | 0.25 | 2.25 | 1.5–3.5 |
| R01-12 | حالات الفشل وإعادة المحاولة في الواجهة | 1 | 0.75 | 0.5 | 0.25 | 2.5 | 1.5–4 |
| R01-13 | اختبارات التكامل والأمان والمتصفحات | 0.5 | 2 | 0.75 | 0.5 | 3.75 | 2.5–6 |
| R01-14 | الأداء وحجما البيانات | 0.5 | 1.5 | 0.75 | 0.25 | 3 | 2–5 |
| R01-15 | حزمة التشغيل والتسليم | 0.75 | 0.75 | 0.25 | 0.25 | 2 | 1.25–3 |
| **Total** | **Same R0.1 scope with text search** | **21.75** | **15.75** | **8** | **5.5** | **51** | **35–79** |

Every package has concrete scope, independent checks, reuse assumptions, dependencies and phase-to-parent assignment in Estimate-Model.json. The CSV rolls those assignments up by each of the26existing Task IDs; each of51hours is counted once in both views. Zero in a phase means that phase was charged to another linked parent/package, not that the requirement/test was waived. The original40-task estimate table is retained for full-product scope with its original different units; do not add it to this pilot estimate or compare it as measured savings.

**Sizing basis:** foundation/auth/spatial/ledger packages carry real setup, transactions, hostile inputs and concurrency work; ordinary category/form work reuses those facilities. Text search reuses the complete query/list/map projection but still pays for normalization, literal matching, derived fields/index review and independent bilingual/short-query tests. Local test authoring belongs to the relevant package; package13 adds cross-feature/security/device composition, package14 measures real load, and package15 validates a clean runnable handover. Repeated failures beyond the budgeted repair cycle require a revised estimate.

The read-only current host inventory found no lines from `dotnet --list-sdks` and no docker/psql CLI on PATH. That does not prove no alternate install/service exists; it does mean a working .NET10/PostGIS test environment has not been demonstrated. Ordinary setup is included above; extraordinary installation/network/admin/device/approval delay is not assumed zero. No application/SDK installation or implementation was performed for this estimate.

**Efficiency already included:** one shared harness/fixtures, one managed authentication path, one ledger, one complete list/map/search query, actual design-token reuse, and one simple runnable handover. Do not add a speculative percentage AI discount. No functional check, security boundary,10m case, whole-result correctness or required device review is removed.

**Conditional elapsed reduction:** run0.5h of independent static locale-label preparation during R01-02 real DB test runtime, and1h of independent handover text authoring/review during R01-14 frozen-candidate load runtime. This models **51−1.5=49.5elapsed hours**; work remains51hours. Runtime/available independent work must actually support the overlap. The rest of locale wiring, test result review, artifact smoke and delivery authorization retain their dependencies. No extra application agent is assumed; no simultaneous schema/auth edits under test. If overlap is unavailable, use51hours. These are modeled opportunities, not measured savings.

**Assessment:**40hours covers only the optimistic35-hour scenario. The expected optimized schedule needs49.5hours, a9.5-hour gap; reducing the target below40 is not recommended. Plan seven working days at up to8hours/day; the last day has1.5expected hours after the first six full days, leaving6.5hours of that calendar capacity for uncertainty, not a promise that every failure fits. The79-hour high scenario approaches ten working days and is not a guaranteed upper bound. The earlier five equal days remain the requested stretch target/history, not the supported expected schedule.

| Forecast working day | Elapsed hours in that day | Main work / carry-over |
|---|---:|---|
| Day1 | 8 | التجهيز وبيئة الاختبار / الجداول والقيود والمهاجرات / الدخول والجلسات والصلاحيات |
| Day2 | 8 | الدخول والجلسات والصلاحيات / منع تكرار الحفظ ونتيجته المجهولة |
| Day3 | 8 | منع تكرار الحفظ ونتيجته المجهولة / إنشاء التصنيفات وتعديلها / اختيار الموقع وحدود المملكة / فحص التقارب والتحذير |
| Day4 | 8 | فحص التقارب والتحذير / تسجيل الأصل دون صور / القائمة والخريطة والتفاصيل |
| Day5 | 8 | القائمة والخريطة والتفاصيل / البحث بالاسم ورقم الأصل / العربية والإنجليزية والتاريخ / حالات الفشل وإعادة المحاولة في الواجهة |
| Day6 | 8 | حالات الفشل وإعادة المحاولة في الواجهة / اختبارات التكامل والأمان والمتصفحات / الأداء وحجما البيانات |
| Day7 | 1.5 | الأداء وحجما البيانات / حزمة التشغيل والتسليم |

Low/expected/high are judgement scenarios sized to the tasks and assumptions, not probabilities. After the first3verified release units, replace forecasts with observed phase/runtime/review/rework evidence; preserve this version. Keep full parent Tasks/Stories/Features and deferred AC incomplete until their own complete requirements/dependencies/evidence are satisfied. Application tests remain NOT RUN; explicit G3 approval is required before code.

### R0.1 search and delivery boundary — SRC-10

| Capability | Proposed method | Current release |
|---|---|---|
| Asset name/number search | React sends `q` to `POST /api/v1/asset-queries`; API applies approved search-only normalization and parameterized literal substring `LIKE` on `search_name OR search_number`. Proposed GIN/`gin_trgm_ops` indexes; original source fields stay intact | **Included**; FR-19, AC-24/25/26/41; T-04-01-01/02 and R01-10 |
| Same list/map query result | One complete minimal response/queryId; atomic latest-result replacement, count/array agreement, soft-deleted exclusion and reachable co-located assets. Search applies to both views | **Included**; relevant AC-24/25/26/28/41; T-04-02-01/02 partial query-consistency scope and T-05-02-01/02 |
| Combined category/status/date filtering | Group name/number OR, then AND supplied filters; inclusive Riyadh dates as specified in Data Model | **Deferred**; remaining FR-20/33 and T-04-02 full scope remain incomplete |
| Nearby asset warning | Real PostGIS WGS84 geography `ST_DWithin10.0m` inclusive with GiST; same category/nondeleted (including out_of_service); authoritative save-time recheck and explicit continue | **Included**; FR-26/28, AC-30/31/33/44, T-06-01-01/02 |

Normalization uses English lowercase and approved أ/إ/آ→ا، ى→ي، ة→ه with diacritics/tatweel removal for search only; never category uniqueness. Escape literal%/_/backslash and preserve original text. An empty query adds no condition. Short/non-trigram patterns can require a wide scan; no new3-character minimum, fuzzy ranking, automatic correction, external search platform or unmeasured performance claim. [Data specification](Data-Model.md#3-القراءة-والتاريخ-والبحث), [task method](Task-Specifications.md#t-04-01-01), [OpenAPI](openapi.json), [PostgreSQL18 index behaviour](https://www.postgresql.org/docs/18/pgtrgm.html#PGTRGM-INDEX), [PostGIS units/index use](https://postgis.net/docs/ST_DWithin.html).

The runnable pilot includes secure sign-in/logout/live role protection; Arabic/English category create/edit; no-photo asset name/category/condition/notes/point registration with immutable server number/time; real reference-boundary admission; map/list/details/status legend/co-located selection; name/number search; same-category proximity/warning/continue; Arabic/English pilot controls/messages/preference and Gregorian Riyadh dates. Controlled first-admin provisioning retains the security proposal; role tests use isolated fixtures, not shipped default credentials or public signup.

**Still later/open:** account-management/reset UI and full administrator lifecycle; photo lifecycle; asset edit/delete and edit-time proximity; category deletion; combined category/status/date filters; global indicators; remaining full-product coverage beyond exposed pilot routes. This phases approved delivery without deleting BA/DR/AC or adding maintenance/inventory. API routes/options that are not implemented/verified stay clearly unavailable/rejected, not silently ignored. Hidden buttons alone do not enforce access. Preserve CSRF/live actor authorization, FK/unique/version/transactional outcomes and required-check outage safety on every exposed write.

The new15work packages allocate26existing Task IDs, including their QA slices. They do not close full parent Tasks/Stories/Features or bypass the original full-product DAG. Their independent release-unit DAG defines which pieces must precede safe pilot integration: environment/schema/auth → shared command ledger → categories/location/proximity → safe create → coherent map/query → text search → language/error completion → cross-feature regression → measured load → handover. Full combined filters remain a later part of the shared-query parents. A partial-scope forecast or test cannot satisfy unimplemented mandatory full-parent scope.

| Required R0.1 evidence | Existing AC/TC parent references; complete applicable subcases, not automatic whole-AC completion |
|---|---|
| Sign-in/direct authorization | AC/TC-01/02/07/08/09/56: credentials, roles, no signup, protected requests/live permissions |
| Categories/no-photo registration | AC/TC-10/11/12/13/14/20/21/56: bounds, IDs/UTC/FK/unique/ETag and bilingual categories |
| Name/number search | **AC/TC-24/25/26/41**: literal substring, English/Arabic examples, empty/short/wildcard-like queries, deleted exclusion and list/map correspondence |
| Real map/location/proximity | AC/TC-28/29/30/31/33/42/44/52: inside/on/outside/coastal/island,9.9/10/10.1m, co-location, warning/continue, real outage |
| Safe retry/language/date | AC/TC-36/37/38/39/46/47/48/54: pilot locale behaviour, dates, lost-response recovery, no duplicate or leaked credentials |
| Measured quality/runnable delivery | AC/TC-49/50/51/52/53/55/57: pilot pages/search and both size scenarios, required device/visual/security checks, setup/operating advice |

Application outcomes remain NOT RUN. Shared whole AC remain unmet until all required subcases across deliveries pass; deferred combined filters are not counted PASS or silently N/A. Recalibrate actual implementation/test/runtime/fix/review after the first3verified release units. Keep the requested40-hour target visible and report actual capacity gaps immediately; do not silently remove text search or tests. Release only with required evidence and human go/no-go after G3-authorized implementation.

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

For the SRC-09/SRC-10 **R0.1 limited increment**, G3 must explicitly identify its release boundary and required TC subcases. Required R0.1 checks and delivery authorization still apply; deferred mandatory full-product AC stay unmet and prevent a full-product completion claim. A pilot label cannot waive any failed/unrun mandatory check of its selected scope. Full-product release retains every original mandatory requirement and its complete evidence obligation.

An approved exception cannot make an unrun/failed mandatory requirement PASS or Done. Only a clear Business Owner scope decision with changed specifications/AC/traceability can change its mandatory scope; preserve the original result/history. Check live GitHub hierarchy/blockers/status against its source policy. [Bounded with/without-Skill comparison](../process/evaluations/TaskSpec-Comparison-02/README.md) and [time log](../tracking/Time-Log.csv) report observed evidence and unavailable values honestly.
