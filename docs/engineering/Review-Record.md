# Engineering v0.2.1 — review evidence and limits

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
