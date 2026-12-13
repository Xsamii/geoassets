# GeoAssets work backlog — Product Design review

[GitHub Project](https://github.com/users/Xsamii/projects/1) · [Machine-readable index](backlog/issue-index.json) · [Verified snapshot](backlog/verification.json)

**103 issues/items:** 12 Epics, 29 Stories, 59 Tasks, 3 genuine design Bugs. Nine business Features remain unchanged; stage-governance epics are not extra application Features. Native hierarchy has 91 parent-child links.

| Status | Items | Meaning |
|---|---:|---|
| Done | 19 | 16 client-approved BA work items plus 3 actually retested prototype presentation/interaction defects; no application Feature completed |
| In Review | 11 | Product Design v0.2 outputs and its approval request; not approved by passing checks |
| Blocked | 73 | Engineering placeholders and application delivery work awaiting the next stage gates |

## Live gate chain

- [BA sign-off #19](https://github.com/Xsamii/geoassets/issues/19) CLOSED with SRC-04 approval evidence.
- [Product Design approval #97](https://github.com/Xsamii/geoassets/issues/97) OPEN/In Review. SRC-04 permits producing the design, not approving these new outputs.
- [Engineering approval #100](https://github.com/Xsamii/geoassets/issues/100) OPEN/Blocked by Product Design. The nine application epics depend on this engineering gate; no application implementation starts now.
- Product Design and Engineering/Bugs views complement All work, BA review, Epics, Stories, Tasks and Delivery board. Fields identify phase, type, feature, status and parent/progress.

## Evidence and limits

[Design package](product-design/README.md), [actual review and Skills evaluation](product-design/Design-Review.md), [portable lifecycle core](process/LIFECYCLE-CORE.md) and [GeoAssets bindings](process/DELIVERY-LIFECYCLE.md). Design defects #101/#102/#103 link the affected story/task, expected date/language criteria, actual before images, failing checks, fix commit and passing retest.

The two design defects were logged retrospectively after the local investigation; creation timestamps are not presented as discovery times. Application acceptance remains NOT RUN in [its separate coverage register](quality/Acceptance-Coverage.csv). This is still a Business Backlog; detailed engineering task decomposition, technology choices and estimates follow authorization of that stage. No assignees, estimates or dates were invented.

## E-00 — Business Analysis review and approval

[Epic #1](https://github.com/Xsamii/geoassets/issues/1) · Business Analysis · Done

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-00-01: Decide concurrency and failure behaviour](https://github.com/Xsamii/geoassets/issues/11) | Done | [T-00-01-01: Review proximity-outage and concurrent-edit alternatives](https://github.com/Xsamii/geoassets/issues/12) — Done<br>[T-00-01-02: Review photo, map, connection and retry outcomes](https://github.com/Xsamii/geoassets/issues/13) — Done |
| [US-00-02: Finalize remaining business rules](https://github.com/Xsamii/geoassets/issues/14) | Done | [T-00-02-01: Agree search, dates and geographic-edge examples](https://github.com/Xsamii/geoassets/issues/15) — Done<br>[T-00-02-02: Agree text/account rules and stale-record outcomes](https://github.com/Xsamii/geoassets/issues/16) — Done |
| [US-00-03: Approve the Business Analysis baseline](https://github.com/Xsamii/geoassets/issues/17) | Done | [T-00-03-01: Review completeness and traceability after decisions](https://github.com/Xsamii/geoassets/issues/18) — Done<br>[T-00-03-02: Record Business Owner approval of a specific BA version](https://github.com/Xsamii/geoassets/issues/19) — Done |
| [US-00-04: Review lifecycle governance and traceability](https://github.com/Xsamii/geoassets/issues/77) | Done | [T-00-04-01: Review work-item states, feature Done and traceability](https://github.com/Xsamii/geoassets/issues/78) — Done<br>[T-00-04-02: Review defect, retest, change and release workflow](https://github.com/Xsamii/geoassets/issues/79) — Done |
| [US-00-05: Review Skills evaluation and honest time tracking](https://github.com/Xsamii/geoassets/issues/80) | Done | [T-00-05-01: Review behavioural Skills evaluation protocol](https://github.com/Xsamii/geoassets/issues/81) — Done<br>[T-00-05-02: Review measured time log and historical gaps](https://github.com/Xsamii/geoassets/issues/82) — Done |

## E-01 — Identity and user administration

[Epic #2](https://github.com/Xsamii/geoassets/issues/2) · Delivery · Blocked

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-01-01: Sign in using local credentials](https://github.com/Xsamii/geoassets/issues/20) | Blocked | [T-01-01-01: Deliver local sign-in and access-denial behaviour](https://github.com/Xsamii/geoassets/issues/21) — Blocked<br>[T-01-01-02: Verify credential matching and unauthenticated access](https://github.com/Xsamii/geoassets/issues/22) — Blocked |
| [US-01-02: Manage user accounts and password resets](https://github.com/Xsamii/geoassets/issues/23) | Blocked | [T-01-02-01: Deliver account lifecycle and reset workflow](https://github.com/Xsamii/geoassets/issues/24) — Blocked<br>[T-01-02-02: Verify uniqueness and lifecycle rules](https://github.com/Xsamii/geoassets/issues/25) — Blocked |
| [US-01-03: Preserve administrator access and enforce current permissions](https://github.com/Xsamii/geoassets/issues/26) | Blocked | [T-01-03-01: Deliver administrator safeguards and next-request permissions](https://github.com/Xsamii/geoassets/issues/27) — Blocked<br>[T-01-03-02: Verify concurrent administrator changes and active sessions](https://github.com/Xsamii/geoassets/issues/28) — Blocked |

## E-02 — Asset register and lifecycle

[Epic #3](https://github.com/Xsamii/geoassets/issues/3) · Delivery · Blocked

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-02-01: Register a geographic asset](https://github.com/Xsamii/geoassets/issues/29) | Blocked | [T-02-01-01: Deliver asset registration and immutable identifiers](https://github.com/Xsamii/geoassets/issues/30) — Blocked<br>[T-02-01-02: Verify asset validation and identifier integrity](https://github.com/Xsamii/geoassets/issues/31) — Blocked |
| [US-02-02: Update asset details, condition and photo](https://github.com/Xsamii/geoassets/issues/32) | Blocked | [T-02-02-01: Deliver asset editing and optional single-photo lifecycle](https://github.com/Xsamii/geoassets/issues/33) — Blocked<br>[T-02-02-02: Verify edit, photo and condition exceptions](https://github.com/Xsamii/geoassets/issues/34) — Blocked |
| [US-02-03: Soft-delete an asset consistently](https://github.com/Xsamii/geoassets/issues/35) | Blocked | [T-02-03-01: Deliver confirmed soft deletion and consistent exclusion](https://github.com/Xsamii/geoassets/issues/36) — Blocked<br>[T-02-03-02: Verify deletion across views and stale requests](https://github.com/Xsamii/geoassets/issues/37) — Blocked |

## E-03 — Bilingual asset categories

[Epic #4](https://github.com/Xsamii/geoassets/issues/4) · Delivery · Blocked

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-03-01: Maintain bilingual flat categories](https://github.com/Xsamii/geoassets/issues/38) | Blocked | [T-03-01-01: Deliver bilingual category creation and editing](https://github.com/Xsamii/geoassets/issues/39) — Blocked<br>[T-03-01-02: Verify names and existing asset references](https://github.com/Xsamii/geoassets/issues/40) — Blocked |
| [US-03-02: Protect categories used by assets](https://github.com/Xsamii/geoassets/issues/41) | Blocked | [T-03-02-01: Deliver category deletion eligibility and clear rejection](https://github.com/Xsamii/geoassets/issues/42) — Blocked<br>[T-03-02-02: Verify historical references and deletion races](https://github.com/Xsamii/geoassets/issues/43) — Blocked |

## E-04 — Asset search and filtering

[Epic #5](https://github.com/Xsamii/geoassets/issues/5) · Delivery · Blocked

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-04-01: Search asset names and numbers](https://github.com/Xsamii/geoassets/issues/44) | Blocked | [T-04-01-01: Deliver approved partial and normalized search](https://github.com/Xsamii/geoassets/issues/45) — Blocked<br>[T-04-01-02: Verify a bilingual search example set](https://github.com/Xsamii/geoassets/issues/46) — Blocked |
| [US-04-02: Filter assets consistently across list and map](https://github.com/Xsamii/geoassets/issues/47) | Blocked | [T-04-02-01: Deliver shared list/map filters and date semantics](https://github.com/Xsamii/geoassets/issues/48) — Blocked<br>[T-04-02-02: Verify combined filters and Riyadh date edges](https://github.com/Xsamii/geoassets/issues/49) — Blocked |

## E-05 — Saudi geographic coverage and interactive map

[Epic #6](https://github.com/Xsamii/geoassets/issues/6) · Delivery · Blocked

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-05-01: Choose an asset point inside Saudi Arabia](https://github.com/Xsamii/geoassets/issues/50) | Blocked | [T-05-01-01: Review map and boundary options then deliver valid location selection](https://github.com/Xsamii/geoassets/issues/51) — Blocked<br>[T-05-01-02: Verify geographic boundaries and unavailable-map behaviour](https://github.com/Xsamii/geoassets/issues/52) — Blocked |
| [US-05-02: Explore assets on an interactive map](https://github.com/Xsamii/geoassets/issues/53) | Blocked | [T-05-02-01: Deliver map browsing and asset detail selection](https://github.com/Xsamii/geoassets/issues/54) — Blocked<br>[T-05-02-02: Verify mobile map interaction and map/list fallback](https://github.com/Xsamii/geoassets/issues/55) — Blocked |

## E-06 — Nearby-asset duplicate warnings

[Epic #7](https://github.com/Xsamii/geoassets/issues/7) · Delivery · Blocked

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-06-01: Review nearby possible duplicates before saving](https://github.com/Xsamii/geoassets/issues/56) | Blocked | [T-06-01-01: Deliver the inclusive 10-metre warning and explicit continuation](https://github.com/Xsamii/geoassets/issues/57) — Blocked<br>[T-06-01-02: Verify proximity threshold and inclusion rules](https://github.com/Xsamii/geoassets/issues/58) — Blocked |
| [US-06-02: Recheck proximity when location or category changes](https://github.com/Xsamii/geoassets/issues/59) | Blocked | [T-06-02-01: Deliver edit-time rechecking and approved check-outage behaviour](https://github.com/Xsamii/geoassets/issues/60) — Blocked<br>[T-06-02-02: Verify self-exclusion, changed categories and check failures](https://github.com/Xsamii/geoassets/issues/61) — Blocked |

## E-07 — Asset dashboard

[Epic #8](https://github.com/Xsamii/geoassets/issues/8) · Delivery · Blocked

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-07-01: View the current asset overview](https://github.com/Xsamii/geoassets/issues/62) | Blocked | [T-07-01-01: Deliver global dashboard totals and distributions](https://github.com/Xsamii/geoassets/issues/63) — Blocked<br>[T-07-01-02: Verify totals after asset changes and with no records](https://github.com/Xsamii/geoassets/issues/64) — Blocked |

## E-08 — Arabic and English experience

[Epic #9](https://github.com/Xsamii/geoassets/issues/9) · Delivery · Blocked

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-08-01: Use Arabic or English with the correct layout](https://github.com/Xsamii/geoassets/issues/65) | Blocked | [T-08-01-01: Deliver complete bilingual interface and local preference](https://github.com/Xsamii/geoassets/issues/66) — Blocked<br>[T-08-01-02: Verify language coverage and retained choice](https://github.com/Xsamii/geoassets/issues/67) — Blocked |
| [US-08-02: Read consistent Saudi registration dates](https://github.com/Xsamii/geoassets/issues/68) | Blocked | [T-08-02-01: Deliver Gregorian Riyadh date presentation](https://github.com/Xsamii/geoassets/issues/69) — Blocked<br>[T-08-02-02: Verify local-midnight and immutable-date cases](https://github.com/Xsamii/geoassets/issues/70) — Blocked |

## E-09 — Data integrity and operational quality

[Epic #10](https://github.com/Xsamii/geoassets/issues/10) · Delivery · Blocked

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-09-01: Receive trustworthy save and conflict outcomes](https://github.com/Xsamii/geoassets/issues/71) | Blocked | [T-09-01-01: Deliver approved failure, retry and concurrent-edit behaviour](https://github.com/Xsamii/geoassets/issues/72) — Blocked<br>[T-09-01-02: Verify interruption and concurrency scenarios end to end](https://github.com/Xsamii/geoassets/issues/73) — Blocked |
| [US-09-02: Validate performance, accessibility and operating readiness](https://github.com/Xsamii/geoassets/issues/74) | Blocked | [T-09-02-01: Define measurement conditions and operational/security recommendations](https://github.com/Xsamii/geoassets/issues/75) — Blocked<br>[T-09-02-02: Execute quality checks and capture acceptance evidence](https://github.com/Xsamii/geoassets/issues/76) — Blocked |
| [US-09-03: Plan and measure growth without core redesign](https://github.com/Xsamii/geoassets/issues/83) | Blocked | [T-09-03-01: Document growth rationale and the two measurement scenarios](https://github.com/Xsamii/geoassets/issues/84) — Blocked<br>[T-09-03-02: Measure and document initial and larger-size performance](https://github.com/Xsamii/geoassets/issues/85) — Blocked |

## E-10 — Product Design review and approval

[Epic #86](https://github.com/Xsamii/geoassets/issues/86) · Product Design · In Review

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-PD-01: Review journeys, screens and product decisions](https://github.com/Xsamii/geoassets/issues/88) | In Review | [T-PD-01-01: Prepare journeys and the screen/state specification](https://github.com/Xsamii/geoassets/issues/89) — In Review<br>[T-PD-01-02: Review PD-D01 to PD-D08 and acceptance coverage](https://github.com/Xsamii/geoassets/issues/90) — In Review |
| [US-PD-02: Review a bilingual desktop and mobile prototype](https://github.com/Xsamii/geoassets/issues/91) | In Review | [T-PD-02-01: Prepare the synthetic interactive prototype](https://github.com/Xsamii/geoassets/issues/92) — In Review<br>[T-PD-02-02: Review responsive language, date and file-control presentation](https://github.com/Xsamii/geoassets/issues/93) — In Review<br>[PD-DEF-01: Browser date mask shows MM/DD instead of approved DD/MM/YYYY](https://github.com/Xsamii/geoassets/issues/101) — Done<br>[PD-DEF-02: Arabic asset form exposes English native file-control text](https://github.com/Xsamii/geoassets/issues/102) — Done<br>[PD-DEF-03: Map marker press motion and phone controls obstruct selection](https://github.com/Xsamii/geoassets/issues/103) — Done |
| [US-PD-03: Verify design evidence and approve the Product Design stage](https://github.com/Xsamii/geoassets/issues/94) | In Review | [T-PD-03-01: Execute design checks and retain failures/corrections/retests](https://github.com/Xsamii/geoassets/issues/95) — In Review<br>[T-PD-03-02: Review practical Skills evaluation, reusable core and measured time](https://github.com/Xsamii/geoassets/issues/96) — In Review<br>[T-PD-03-03: Approve a specific Product Design version before engineering](https://github.com/Xsamii/geoassets/issues/97) — In Review |

## E-11 — Engineering Planning and Solution Design â€” gated

[Epic #87](https://github.com/Xsamii/geoassets/issues/87) · Engineering Planning · Blocked

| Story | State | Tasks / linked design defects |
|---|---|---|
| [US-ENG-01: Plan and approve the technical solution after design approval](https://github.com/Xsamii/geoassets/issues/98) | Blocked | [T-ENG-01-01: Prepare Engineering Planning and Solution Design after the product gate](https://github.com/Xsamii/geoassets/issues/99) — Blocked<br>[T-ENG-01-02: Approve engineering outputs before application implementation](https://github.com/Xsamii/geoassets/issues/100) — Blocked |
