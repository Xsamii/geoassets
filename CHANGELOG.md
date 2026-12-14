# Change log

## Product Design v0.1 — 13 December 2026 — In Review

- Recorded explicit BA v0.3 approval in SRC-04 and advanced only to Product Design; engineering/implementation retain separate gates.
- Prepared Arabic/English journeys, nine screen/state groups, eight proposed product decisions, a desktop/mobile synthetic interactive prototype and 57-row design bindings.
- Executed actual browser/visual review: initial harness failure retained, two genuine presentation defects found after an initial automated green, failing regressions recorded, corrections retested, final 30 declared design checks passing. A mandatory check deliberately unable to run remains NOT RUN/nonzero, never PASS.
- No application acceptance, persistence/security/geography/concurrency/performance verification or independent Skill benchmark is claimed. All 57 app AC remain NOT RUN; unknown effort/cost/token values remain unknown.
- Separated portable lifecycle principles and Skill workflow from GeoAssets project bindings, preserving seven Skills and pinned licenses.
- Reconciled 102 GitHub items with native hierarchy and actual gate chain: 16 BA items and 2 retested design defects Done, 11 Product Design items In Review, 73 future engineering/delivery items Blocked.

## BA v0.3 — 13 December 2026 — Phase approval pending

- Incorporated client-approved DR-01–DR-10, preserving the exact review as SRC-03 and the earlier immutable baseline.
- Corrected Arabic search to include ة/ه for search only; Username 3–30, required Full Name <=100, category names <=50, photo <=5,000,000 bytes; removed the proposed forced first-login password change.
- Updated 36 functional requirements, expanded to 30 business rules, 11 nonfunctional requirements and 57 acceptance criteria, with stable existing identifiers.
- Added 250-account/50,000-asset growth without core redesign; initial performance targets remain mandatory at 50 accounts/10,000 assets and larger-size results are documented separately.
- Added lifecycle/Done/defect/retest/release methodology, behavioural Skill evaluation protocol, empty application test-run registers and an honest measured/unrecorded time ledger.
- Reconciled the Business Backlog with decisions: 10 epics, 25 stories and 50 tasks; closed decision-review work only, kept BA sign-off and application work blocked. The backlog remains distinct from future detailed engineering planning.
- Updated only the two project-authored Skills and their hashes; upstream versions/licenses unchanged. No new stage-specific Skill, application design or implementation added.

## Implementation/testing skill pack — 13 December 2026

- Researched upstream skills on the web and added seven repo-local skills: five selected upstream/adapted skills and two GeoAssets-specific implementation/acceptance skills.
- Pinned OpenAI, Microsoft and Superpowers source commits, preserved licenses, documented adaptations and added per-file integrity metadata.
- Added AGENTS.md routing, a skill catalogue and a dependency-free packaging verifier. No application runtime, browser dependencies or plugin hooks installed.
- BA remains unapproved; no application design, implementation or application-test result is implied.

## Project backlog — 13 December 2026

- Created a private repository-linked GitHub Project with 10 epics, 22 user stories and 44 tasks using native sub-issue hierarchy.
- Added type, feature, phase and status fields, plus review/type views and a delivery board.
- Kept current Business Analysis work in Todo and post-approval delivery work Blocked; delivery epics depend on explicit Business Owner sign-off.
- Added a linked backlog guide and machine-readable issue index. No change to BA approval state or current/future scope.

## v0.2 — 13 December 2026 — Draft, pending Business Owner approval

- Incorporated the client's Q-01–Q-22 answers; retained their exact attachment as a source.
- Added explicit local account management and immediate access-change requirements.
- Confirmed generated immutable asset numbers/dates, mandatory fields, text limits and optional single photo.
- Confirmed point assets within Saudi Arabia, inclusive 10-metre proximity rules, soft deletion and category-reference protection.
- Defined bilingual categories, interface language/date behaviour, synchronized search/map results and global dashboard scope.
- Organized 9 Features, 36 functional requirements, 24 business rules, 10 nonfunctional requirements and 54 draft acceptance criteria.
- Added 10 decision groups with alternatives and recommendations; no pending behaviour or technical mechanism treated as approved.
- Added traceability, approval checklist, project instructions, analysis workflows and an honest skills/tool inventory.
- Preserved v0.1 and the future-enhancement proposal; no Product Design or Implementation started.

## v0.1 — 13 December 2026 — Superseded draft

- Initial analysis of original scope with 22 clarification questions and preliminary acceptance criteria.
- Separate maintenance/inventory expansion proposal; client subsequently confirmed these are future scope only.

## 2026-12-13 — Product Design v0.2 review revision

User requested a visible map dashboard and Taste design guidance. S-02 now combines map exploration, shared asset filters and a selection preview while global indicators remain unfiltered. Phone prioritizes the map with expandable filters. Revised PD-D01/02 remain pending approval; no engineering/provider/stack selection or application implementation. Preserved earlier design runs and added map interaction/responsive checks, including a real press-animation regression and correction. See the current [design review](docs/product-design/Design-Review.md).

## 2026-12-13 — Engineering v0.1 review and Product Design v0.3

SRC-05 permits concurrent engineering/visual review; removed obsolete #97 blockers and retained explicit engineering approval #100 before Implementation. Proposed alternatives, architecture/security/data/OpenAPI/operations/test/delivery specification,40 existing task estimates/dependencies and57 planned TC cases; no application execution. Map centrality refined, reusable design tokens/components documented and exercised on an unrelated RoomBook design specimen. Mandatory-failure exceptions cannot supply completion; intended two-Skill updates preserve pins/licenses. Actual review evidence/unknown costs and estimated effort remain distinct.

## 2026-12-14 — Engineering v0.2: React direction (SRC-06)

User confirms team React experience and prefers separate frontend/backend code for maintenance. React/TypeScript/Vite replaces proposed Razor Pages; ASP.NET Core Web API and domain/database/API behavior retained. Same-origin deployment and existing cookie/CSRF safeguards retained; routing/state/cache/Leaflet lifecycle and test implications documented. Existing estimates remain provisional without invented speed/cost savings; #100 approval still required before Implementation. Prior v0.1 release/evidence preserved.

## 2026-12-14 — Engineering v0.2.1: PostGIS rationale (SRC-07)

Clarify one authoritative asset/location source and in-database spatial operations without an extra GIS service-server for current scope. ArcGIS Enterprise reference-registered-data can avoid copying, so redundancy is not a mandatory disadvantage. Distinguish basemap/licensing, technical copies and physical deployment; note provider-specific migration/testing effort without implementing multiple providers. No DB/API/business scope or approval change.
