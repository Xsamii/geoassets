# GeoAssets work backlog — concurrent visual and engineering review

[GitHub Project](https://github.com/users/Xsamii/projects/1) · [Index](backlog/issue-index.json) · [Live verification](backlog/verification.json)

SRC-05 allows engineering without Product Design approval. #97 remains visual review, #100 is required explicit engineering approval before Implementation. Existing103 items:12 Epics,29 Stories,59 Tasks,3 design Bugs;91 native parent-child links.19 Done (16 BA items +3 retested design bugs),15 In Review (design/engineering governance),69 Blocked application delivery items. No application Feature complete.

[Engineering v0.3](engineering/README.md) adds [task-level specifications](engineering/Task-Specifications.md) and AI-assisted forecasts to40 existing delivery Tasks and57 planned TC cases, all application results NOT RUN. [Design System](product-design/Design-System.md) and [transfer exercise](process/evaluations/RoomBook-Transfer-01.md) continue visual/method review. No duplicated application Stories/Tasks created for this study.

[SRC-09](sources/Client-First-Release-Target.md) confirms a limited R0.1 delivery target of5working days ×8hours after G3: sign-in, categories, asset registration, map/proximity. [Daily allocation and deferred work](engineering/Delivery-Plan.md#first-release-target--src-09-15december2026) reference slices under existing Tasks, not new duplicate items or completed parents. Remaining full-product requirements stay open; all application statuses and #100 remain unchanged.

## E-00 — Business Analysis review and approval

[E-00: Business Analysis review and approval](https://github.com/Xsamii/geoassets/issues/1) · Business Analysis · Done

| Story | State | Tasks / defects |
|---|---|---|
| [US-00-01: Decide concurrency and failure behaviour](https://github.com/Xsamii/geoassets/issues/11) | Done | [T-00-01-01: Review proximity-outage and concurrent-edit alternatives](https://github.com/Xsamii/geoassets/issues/12) — Done<br>[T-00-01-02: Review photo, map, connection and retry outcomes](https://github.com/Xsamii/geoassets/issues/13) — Done |
| [US-00-02: Finalize remaining business rules](https://github.com/Xsamii/geoassets/issues/14) | Done | [T-00-02-01: Agree search, dates and geographic-edge examples](https://github.com/Xsamii/geoassets/issues/15) — Done<br>[T-00-02-02: Agree text/account rules and stale-record outcomes](https://github.com/Xsamii/geoassets/issues/16) — Done |
| [US-00-03: Approve the Business Analysis baseline](https://github.com/Xsamii/geoassets/issues/17) | Done | [T-00-03-01: Review completeness and traceability after decisions](https://github.com/Xsamii/geoassets/issues/18) — Done<br>[T-00-03-02: Record Business Owner approval of a specific BA version](https://github.com/Xsamii/geoassets/issues/19) — Done |
| [US-00-04: Review lifecycle governance and traceability](https://github.com/Xsamii/geoassets/issues/77) | Done | [T-00-04-01: Review work-item states, feature Done and traceability](https://github.com/Xsamii/geoassets/issues/78) — Done<br>[T-00-04-02: Review defect, retest, change and release workflow](https://github.com/Xsamii/geoassets/issues/79) — Done |
| [US-00-05: Review Skills evaluation and honest time tracking](https://github.com/Xsamii/geoassets/issues/80) | Done | [T-00-05-01: Review behavioural Skills evaluation protocol](https://github.com/Xsamii/geoassets/issues/81) — Done<br>[T-00-05-02: Review measured time log and historical gaps](https://github.com/Xsamii/geoassets/issues/82) — Done |

## E-01 — Identity and user administration

[E-01: Identity and user administration](https://github.com/Xsamii/geoassets/issues/2) · Delivery · Blocked

| Story | State | Tasks / defects |
|---|---|---|
| [US-01-01: Sign in using local credentials](https://github.com/Xsamii/geoassets/issues/20) | Blocked | [T-01-01-01: Deliver local sign-in and access-denial behaviour](https://github.com/Xsamii/geoassets/issues/21) — Blocked<br>[T-01-01-02: Verify credential matching and unauthenticated access](https://github.com/Xsamii/geoassets/issues/22) — Blocked |
| [US-01-02: Manage user accounts and password resets](https://github.com/Xsamii/geoassets/issues/23) | Blocked | [T-01-02-01: Deliver account lifecycle and reset workflow](https://github.com/Xsamii/geoassets/issues/24) — Blocked<br>[T-01-02-02: Verify uniqueness and lifecycle rules](https://github.com/Xsamii/geoassets/issues/25) — Blocked |
| [US-01-03: Preserve administrator access and enforce current permissions](https://github.com/Xsamii/geoassets/issues/26) | Blocked | [T-01-03-01: Deliver administrator safeguards and next-request permissions](https://github.com/Xsamii/geoassets/issues/27) — Blocked<br>[T-01-03-02: Verify concurrent administrator changes and active sessions](https://github.com/Xsamii/geoassets/issues/28) — Blocked |

## E-02 — Asset register and lifecycle

[E-02: Asset register and lifecycle](https://github.com/Xsamii/geoassets/issues/3) · Delivery · Blocked

| Story | State | Tasks / defects |
|---|---|---|
| [US-02-01: Register a geographic asset](https://github.com/Xsamii/geoassets/issues/29) | Blocked | [T-02-01-01: Deliver asset registration and immutable identifiers](https://github.com/Xsamii/geoassets/issues/30) — Blocked<br>[T-02-01-02: Verify asset validation and identifier integrity](https://github.com/Xsamii/geoassets/issues/31) — Blocked |
| [US-02-02: Update asset details, condition and photo](https://github.com/Xsamii/geoassets/issues/32) | Blocked | [T-02-02-01: Deliver asset editing and optional single-photo lifecycle](https://github.com/Xsamii/geoassets/issues/33) — Blocked<br>[T-02-02-02: Verify edit, photo and condition exceptions](https://github.com/Xsamii/geoassets/issues/34) — Blocked |
| [US-02-03: Soft-delete an asset consistently](https://github.com/Xsamii/geoassets/issues/35) | Blocked | [T-02-03-01: Deliver confirmed soft deletion and consistent exclusion](https://github.com/Xsamii/geoassets/issues/36) — Blocked<br>[T-02-03-02: Verify deletion across views and stale requests](https://github.com/Xsamii/geoassets/issues/37) — Blocked |

## E-03 — Bilingual asset categories

[E-03: Bilingual asset categories](https://github.com/Xsamii/geoassets/issues/4) · Delivery · Blocked

| Story | State | Tasks / defects |
|---|---|---|
| [US-03-01: Maintain bilingual flat categories](https://github.com/Xsamii/geoassets/issues/38) | Blocked | [T-03-01-01: Deliver bilingual category creation and editing](https://github.com/Xsamii/geoassets/issues/39) — Blocked<br>[T-03-01-02: Verify names and existing asset references](https://github.com/Xsamii/geoassets/issues/40) — Blocked |
| [US-03-02: Protect categories used by assets](https://github.com/Xsamii/geoassets/issues/41) | Blocked | [T-03-02-01: Deliver category deletion eligibility and clear rejection](https://github.com/Xsamii/geoassets/issues/42) — Blocked<br>[T-03-02-02: Verify historical references and deletion races](https://github.com/Xsamii/geoassets/issues/43) — Blocked |

## E-04 — Asset search and filtering

[E-04: Asset search and filtering](https://github.com/Xsamii/geoassets/issues/5) · Delivery · Blocked

| Story | State | Tasks / defects |
|---|---|---|
| [US-04-01: Search asset names and numbers](https://github.com/Xsamii/geoassets/issues/44) | Blocked | [T-04-01-01: Deliver approved partial and normalized search](https://github.com/Xsamii/geoassets/issues/45) — Blocked<br>[T-04-01-02: Verify a bilingual search example set](https://github.com/Xsamii/geoassets/issues/46) — Blocked |
| [US-04-02: Filter assets consistently across list and map](https://github.com/Xsamii/geoassets/issues/47) | Blocked | [T-04-02-01: Deliver shared list/map filters and date semantics](https://github.com/Xsamii/geoassets/issues/48) — Blocked<br>[T-04-02-02: Verify combined filters and Riyadh date edges](https://github.com/Xsamii/geoassets/issues/49) — Blocked |

## E-05 — Saudi geographic coverage and interactive map

[E-05: Saudi geographic coverage and interactive map](https://github.com/Xsamii/geoassets/issues/6) · Delivery · Blocked

| Story | State | Tasks / defects |
|---|---|---|
| [US-05-01: Choose an asset point inside Saudi Arabia](https://github.com/Xsamii/geoassets/issues/50) | Blocked | [T-05-01-01: Review map and boundary options then deliver valid location selection](https://github.com/Xsamii/geoassets/issues/51) — Blocked<br>[T-05-01-02: Verify geographic boundaries and unavailable-map behaviour](https://github.com/Xsamii/geoassets/issues/52) — Blocked |
| [US-05-02: Explore assets on an interactive map](https://github.com/Xsamii/geoassets/issues/53) | Blocked | [T-05-02-01: Deliver map browsing and asset detail selection](https://github.com/Xsamii/geoassets/issues/54) — Blocked<br>[T-05-02-02: Verify mobile map interaction and map/list fallback](https://github.com/Xsamii/geoassets/issues/55) — Blocked |

## E-06 — Nearby-asset duplicate warnings

[E-06: Nearby-asset duplicate warnings](https://github.com/Xsamii/geoassets/issues/7) · Delivery · Blocked

| Story | State | Tasks / defects |
|---|---|---|
| [US-06-01: Review nearby possible duplicates before saving](https://github.com/Xsamii/geoassets/issues/56) | Blocked | [T-06-01-01: Deliver the inclusive 10-metre warning and explicit continuation](https://github.com/Xsamii/geoassets/issues/57) — Blocked<br>[T-06-01-02: Verify proximity threshold and inclusion rules](https://github.com/Xsamii/geoassets/issues/58) — Blocked |
| [US-06-02: Recheck proximity when location or category changes](https://github.com/Xsamii/geoassets/issues/59) | Blocked | [T-06-02-01: Deliver edit-time rechecking and approved check-outage behaviour](https://github.com/Xsamii/geoassets/issues/60) — Blocked<br>[T-06-02-02: Verify self-exclusion, changed categories and check failures](https://github.com/Xsamii/geoassets/issues/61) — Blocked |

## E-07 — Asset dashboard

[E-07: Asset dashboard](https://github.com/Xsamii/geoassets/issues/8) · Delivery · Blocked

| Story | State | Tasks / defects |
|---|---|---|
| [US-07-01: View the current asset overview](https://github.com/Xsamii/geoassets/issues/62) | Blocked | [T-07-01-01: Deliver global dashboard totals and distributions](https://github.com/Xsamii/geoassets/issues/63) — Blocked<br>[T-07-01-02: Verify totals after asset changes and with no records](https://github.com/Xsamii/geoassets/issues/64) — Blocked |

## E-08 — Arabic and English experience

[E-08: Arabic and English experience](https://github.com/Xsamii/geoassets/issues/9) · Delivery · Blocked

| Story | State | Tasks / defects |
|---|---|---|
| [US-08-01: Use Arabic or English with the correct layout](https://github.com/Xsamii/geoassets/issues/65) | Blocked | [T-08-01-01: Deliver complete bilingual interface and local preference](https://github.com/Xsamii/geoassets/issues/66) — Blocked<br>[T-08-01-02: Verify language coverage and retained choice](https://github.com/Xsamii/geoassets/issues/67) — Blocked |
| [US-08-02: Read consistent Saudi registration dates](https://github.com/Xsamii/geoassets/issues/68) | Blocked | [T-08-02-01: Deliver Gregorian Riyadh date presentation](https://github.com/Xsamii/geoassets/issues/69) — Blocked<br>[T-08-02-02: Verify local-midnight and immutable-date cases](https://github.com/Xsamii/geoassets/issues/70) — Blocked |

## E-09 — Data integrity and operational quality

[E-09: Data integrity and operational quality](https://github.com/Xsamii/geoassets/issues/10) · Delivery · Blocked

| Story | State | Tasks / defects |
|---|---|---|
| [US-09-01: Receive trustworthy save and conflict outcomes](https://github.com/Xsamii/geoassets/issues/71) | Blocked | [T-09-01-01: Deliver approved failure, retry and concurrent-edit behaviour](https://github.com/Xsamii/geoassets/issues/72) — Blocked<br>[T-09-01-02: Verify interruption and concurrency scenarios end to end](https://github.com/Xsamii/geoassets/issues/73) — Blocked |
| [US-09-02: Validate performance, accessibility and operating readiness](https://github.com/Xsamii/geoassets/issues/74) | Blocked | [T-09-02-01: Define measurement conditions and operational/security recommendations](https://github.com/Xsamii/geoassets/issues/75) — Blocked<br>[T-09-02-02: Execute quality checks and capture acceptance evidence](https://github.com/Xsamii/geoassets/issues/76) — Blocked |
| [US-09-03: Plan and measure growth without core redesign](https://github.com/Xsamii/geoassets/issues/83) | Blocked | [T-09-03-01: Document growth rationale and the two measurement scenarios](https://github.com/Xsamii/geoassets/issues/84) — Blocked<br>[T-09-03-02: Measure and document initial and larger-size performance](https://github.com/Xsamii/geoassets/issues/85) — Blocked |

## E-10 — Product Design review and approval

[E-10: Product Design review and approval](https://github.com/Xsamii/geoassets/issues/86) · Product Design · In Review

| Story | State | Tasks / defects |
|---|---|---|
| [US-PD-01: Review journeys, screens and product decisions](https://github.com/Xsamii/geoassets/issues/88) | In Review | [T-PD-01-01: Prepare journeys and the screen/state specification](https://github.com/Xsamii/geoassets/issues/89) — In Review<br>[T-PD-01-02: Review PD-D01 to PD-D08 and acceptance coverage](https://github.com/Xsamii/geoassets/issues/90) — In Review |
| [US-PD-02: Review a bilingual desktop and mobile prototype](https://github.com/Xsamii/geoassets/issues/91) | In Review | [T-PD-02-01: Prepare the synthetic interactive prototype](https://github.com/Xsamii/geoassets/issues/92) — In Review<br>[T-PD-02-02: Review responsive language, date and file-control presentation](https://github.com/Xsamii/geoassets/issues/93) — In Review<br>[PD-DEF-01: Browser date mask shows MM/DD instead of approved DD/MM/YYYY](https://github.com/Xsamii/geoassets/issues/101) — Done<br>[PD-DEF-02: Arabic asset form exposes English native file-control text](https://github.com/Xsamii/geoassets/issues/102) — Done<br>[PD-DEF-03: Map marker press motion and phone controls obstruct selection](https://github.com/Xsamii/geoassets/issues/103) — Done |
| [US-PD-03: Review design evidence, reusable method and final visual design](https://github.com/Xsamii/geoassets/issues/94) | In Review | [T-PD-03-01: Execute design checks and retain failures/corrections/retests](https://github.com/Xsamii/geoassets/issues/95) — In Review<br>[T-PD-03-02: Review practical Skills evaluation, reusable core and measured time](https://github.com/Xsamii/geoassets/issues/96) — In Review<br>[T-PD-03-03: Complete final visual Product Design review](https://github.com/Xsamii/geoassets/issues/97) — In Review |

## E-11 — Engineering Planning and Technical Specification review

[E-11: Engineering Planning and Technical Specification review](https://github.com/Xsamii/geoassets/issues/87) · Engineering Planning · In Review

| Story | State | Tasks / defects |
|---|---|---|
| [US-ENG-01: Review the technical solution alongside visual design](https://github.com/Xsamii/geoassets/issues/98) | In Review | [T-ENG-01-01: Prepare Engineering Planning and Technical Specification](https://github.com/Xsamii/geoassets/issues/99) — In Review<br>[T-ENG-01-02: Approve engineering outputs before application implementation](https://github.com/Xsamii/geoassets/issues/100) — In Review |

## SRC-06 — React direction, 14/12/2026

The user confirms React experience and frontend preference. [Engineering v0.2](engineering/README.md) replaces the Razor Pages proposal with React/TypeScript/Vite + ASP.NET Core Web API. Existing40 application Tasks/57 planned cases and all parent-child IDs are preserved; estimates remain provisional pending staffing/refinement. No stage approval or state transition to Implementation was inferred. Source: [SRC-06](sources/Client-React-Direction.md).

## SRC-07 — PostGIS architecture rationale

[Engineering v0.3](engineering/README.md) clarifies one authoritative asset/location source and no extra GIS service-server component for current functions. ArcGIS referenced-data deployment need not copy data. Basemap selection, backup/cache costs and provider-specific migration work remain separate. [Source](sources/Client-PostGIS-Rationale.md). No Task/state/hierarchy or business-scope change; G3/#100 remains open and Implementation blocked.

## SRC-10 — R0.1 search and independent estimate

[Source](sources/Client-R01-Estimate-and-Search.md) includes name/asset-number search in the pilot. [Detailed estimate](engineering/Delivery-Plan.md#detailed-r01-estimate--src-10-16december2026) sizes15technical work packages and [rolls up26existing Task IDs](engineering/R0.1-Task-Estimates.csv), without duplicate GitHub items or parent completion.51serialized hours /49.5conditional elapsed;35–79scenario range.40hours remains requested; seven8-hour days is recommended, not an approved changed deadline. Full combined filters remain later; all application/gate states unchanged.

## SRC-11 — parallel resource comparison

[Comparative study](engineering/Delivery-Plan.md#parallel-agent-scenario--src-11-16december2026) preserves all SRC-10 pilot scope/checks and26parent allocations. Two-agent central model31.75elapsed/55total activities includes4coordination hours;40target retains8.25margin, but high scenario exceeds40. No duplicate Task/milestone or parent completion; #100 remains open. [Phase/resource witness](engineering/R0.1-Parallel-Schedule.csv).

## SRC-12 — requested16-hour target

[Source](sources/Client-R01-Sixteen-Hour-Target.md) changes elapsed capacity to16hours, not scope/tests/effort. Two-agent central31.75h has15.75h gap; target unsupported. [Plan](engineering/Delivery-Plan.md) preserves earlier40h benchmarks and all task/gate states; no milestone or parent completion created.
