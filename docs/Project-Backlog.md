# GeoAssets project backlog

[Open GitHub Project](https://github.com/users/Xsamii/projects/1) · [Repository issues](https://github.com/Xsamii/geoassets/issues)

The private project uses native sub-issues: **Epic → User Story → Task**. This is a planning backlog, not approval to start Product Design or Implementation. Maintenance and inventory remain excluded.

## Workflow and approval gate

- 10 epics, 22 stories and 44 tasks; 76 repository issues total.
- Start with the Business Analysis review epic. All post-approval items are marked Blocked.
- Delivery epics depend on [Business Owner sign-off #19](https://github.com/Xsamii/geoassets/issues/19). Closing it requires actual versioned approval evidence.
- The approval gate does not auto-start tasks; update readiness only after confirming the approval and dependencies.
- Project fields: Work item type, Feature, Phase and Status, plus Parent issue and Sub-issues progress.
- Views: All work, BA review, Epics, User stories, Tasks and Delivery board.
- No assignees, dates, estimates or technology selections have been committed.
- Each issue links the BA, acceptance criteria, pending decisions and parent/child context.
- [Machine-readable issue index](backlog/issue-index.json).
- [Verified Project snapshot](backlog/verification.json): all 76 items, 66 parent-child links, nine approval-blocked epics, and expected fields/statuses checked successfully. This verifies project setup only, not application acceptance.

## E-00 — Business Analysis review and approval

[Epic #1](https://github.com/Xsamii/geoassets/issues/1) · Feature: BA · Phase: Business Analysis

| User story | Tasks |
|---|---|
| [US-00-01: Decide concurrency and failure behaviour](https://github.com/Xsamii/geoassets/issues/11) | [T-00-01-01: Review proximity-outage and concurrent-edit alternatives](https://github.com/Xsamii/geoassets/issues/12)<br>[T-00-01-02: Review photo, map, connection and retry outcomes](https://github.com/Xsamii/geoassets/issues/13) |
| [US-00-02: Finalize remaining business rules](https://github.com/Xsamii/geoassets/issues/14) | [T-00-02-01: Agree search, dates and geographic-edge examples](https://github.com/Xsamii/geoassets/issues/15)<br>[T-00-02-02: Agree text/account rules and stale-record outcomes](https://github.com/Xsamii/geoassets/issues/16) |
| [US-00-03: Approve the Business Analysis baseline](https://github.com/Xsamii/geoassets/issues/17) | [T-00-03-01: Review completeness and traceability after decisions](https://github.com/Xsamii/geoassets/issues/18)<br>[T-00-03-02: Record Business Owner approval of a specific BA version](https://github.com/Xsamii/geoassets/issues/19) |

## E-01 — Identity and user administration

[Epic #2](https://github.com/Xsamii/geoassets/issues/2) · Feature: F-01 · Phase: After BA approval

| User story | Tasks |
|---|---|
| [US-01-01: Sign in using local credentials](https://github.com/Xsamii/geoassets/issues/20) | [T-01-01-01: Deliver local sign-in and access-denial behaviour](https://github.com/Xsamii/geoassets/issues/21)<br>[T-01-01-02: Verify credential matching and unauthenticated access](https://github.com/Xsamii/geoassets/issues/22) |
| [US-01-02: Manage user accounts and password resets](https://github.com/Xsamii/geoassets/issues/23) | [T-01-02-01: Deliver account lifecycle and reset workflow](https://github.com/Xsamii/geoassets/issues/24)<br>[T-01-02-02: Verify uniqueness and lifecycle rules](https://github.com/Xsamii/geoassets/issues/25) |
| [US-01-03: Preserve administrator access and enforce current permissions](https://github.com/Xsamii/geoassets/issues/26) | [T-01-03-01: Deliver administrator safeguards and next-request permissions](https://github.com/Xsamii/geoassets/issues/27)<br>[T-01-03-02: Verify concurrent administrator changes and active sessions](https://github.com/Xsamii/geoassets/issues/28) |

## E-02 — Asset register and lifecycle

[Epic #3](https://github.com/Xsamii/geoassets/issues/3) · Feature: F-02 · Phase: After BA approval

| User story | Tasks |
|---|---|
| [US-02-01: Register a geographic asset](https://github.com/Xsamii/geoassets/issues/29) | [T-02-01-01: Deliver asset registration and immutable identifiers](https://github.com/Xsamii/geoassets/issues/30)<br>[T-02-01-02: Verify asset validation and identifier integrity](https://github.com/Xsamii/geoassets/issues/31) |
| [US-02-02: Update asset details, condition and photo](https://github.com/Xsamii/geoassets/issues/32) | [T-02-02-01: Deliver asset editing and optional single-photo lifecycle](https://github.com/Xsamii/geoassets/issues/33)<br>[T-02-02-02: Verify edit, photo and condition exceptions](https://github.com/Xsamii/geoassets/issues/34) |
| [US-02-03: Soft-delete an asset consistently](https://github.com/Xsamii/geoassets/issues/35) | [T-02-03-01: Deliver confirmed soft deletion and consistent exclusion](https://github.com/Xsamii/geoassets/issues/36)<br>[T-02-03-02: Verify deletion across views and stale requests](https://github.com/Xsamii/geoassets/issues/37) |

## E-03 — Bilingual asset categories

[Epic #4](https://github.com/Xsamii/geoassets/issues/4) · Feature: F-03 · Phase: After BA approval

| User story | Tasks |
|---|---|
| [US-03-01: Maintain bilingual flat categories](https://github.com/Xsamii/geoassets/issues/38) | [T-03-01-01: Deliver bilingual category creation and editing](https://github.com/Xsamii/geoassets/issues/39)<br>[T-03-01-02: Verify names and existing asset references](https://github.com/Xsamii/geoassets/issues/40) |
| [US-03-02: Protect categories used by assets](https://github.com/Xsamii/geoassets/issues/41) | [T-03-02-01: Deliver category deletion eligibility and clear rejection](https://github.com/Xsamii/geoassets/issues/42)<br>[T-03-02-02: Verify historical references and deletion races](https://github.com/Xsamii/geoassets/issues/43) |

## E-04 — Asset search and filtering

[Epic #5](https://github.com/Xsamii/geoassets/issues/5) · Feature: F-04 · Phase: After BA approval

| User story | Tasks |
|---|---|
| [US-04-01: Search asset names and numbers](https://github.com/Xsamii/geoassets/issues/44) | [T-04-01-01: Deliver approved partial and normalized search](https://github.com/Xsamii/geoassets/issues/45)<br>[T-04-01-02: Verify a bilingual search example set](https://github.com/Xsamii/geoassets/issues/46) |
| [US-04-02: Filter assets consistently across list and map](https://github.com/Xsamii/geoassets/issues/47) | [T-04-02-01: Deliver shared list/map filters and date semantics](https://github.com/Xsamii/geoassets/issues/48)<br>[T-04-02-02: Verify combined filters and Riyadh date edges](https://github.com/Xsamii/geoassets/issues/49) |

## E-05 — Saudi geographic coverage and interactive map

[Epic #6](https://github.com/Xsamii/geoassets/issues/6) · Feature: F-05 · Phase: After BA approval

| User story | Tasks |
|---|---|
| [US-05-01: Choose an asset point inside Saudi Arabia](https://github.com/Xsamii/geoassets/issues/50) | [T-05-01-01: Review map and boundary options then deliver valid location selection](https://github.com/Xsamii/geoassets/issues/51)<br>[T-05-01-02: Verify geographic boundaries and unavailable-map behaviour](https://github.com/Xsamii/geoassets/issues/52) |
| [US-05-02: Explore assets on an interactive map](https://github.com/Xsamii/geoassets/issues/53) | [T-05-02-01: Deliver map browsing and asset detail selection](https://github.com/Xsamii/geoassets/issues/54)<br>[T-05-02-02: Verify mobile map interaction and map/list fallback](https://github.com/Xsamii/geoassets/issues/55) |

## E-06 — Nearby-asset duplicate warnings

[Epic #7](https://github.com/Xsamii/geoassets/issues/7) · Feature: F-06 · Phase: After BA approval

| User story | Tasks |
|---|---|
| [US-06-01: Review nearby possible duplicates before saving](https://github.com/Xsamii/geoassets/issues/56) | [T-06-01-01: Deliver the inclusive 10-metre warning and explicit continuation](https://github.com/Xsamii/geoassets/issues/57)<br>[T-06-01-02: Verify proximity threshold and inclusion rules](https://github.com/Xsamii/geoassets/issues/58) |
| [US-06-02: Recheck proximity when location or category changes](https://github.com/Xsamii/geoassets/issues/59) | [T-06-02-01: Deliver edit-time rechecking and approved check-outage behaviour](https://github.com/Xsamii/geoassets/issues/60)<br>[T-06-02-02: Verify self-exclusion, changed categories and check failures](https://github.com/Xsamii/geoassets/issues/61) |

## E-07 — Asset dashboard

[Epic #8](https://github.com/Xsamii/geoassets/issues/8) · Feature: F-07 · Phase: After BA approval

| User story | Tasks |
|---|---|
| [US-07-01: View the current asset overview](https://github.com/Xsamii/geoassets/issues/62) | [T-07-01-01: Deliver global dashboard totals and distributions](https://github.com/Xsamii/geoassets/issues/63)<br>[T-07-01-02: Verify totals after asset changes and with no records](https://github.com/Xsamii/geoassets/issues/64) |

## E-08 — Arabic and English experience

[Epic #9](https://github.com/Xsamii/geoassets/issues/9) · Feature: F-08 · Phase: After BA approval

| User story | Tasks |
|---|---|
| [US-08-01: Use Arabic or English with the correct layout](https://github.com/Xsamii/geoassets/issues/65) | [T-08-01-01: Deliver complete bilingual interface and local preference](https://github.com/Xsamii/geoassets/issues/66)<br>[T-08-01-02: Verify language coverage and retained choice](https://github.com/Xsamii/geoassets/issues/67) |
| [US-08-02: Read consistent Saudi registration dates](https://github.com/Xsamii/geoassets/issues/68) | [T-08-02-01: Deliver Gregorian Riyadh date presentation](https://github.com/Xsamii/geoassets/issues/69)<br>[T-08-02-02: Verify local-midnight and immutable-date cases](https://github.com/Xsamii/geoassets/issues/70) |

## E-09 — Data integrity and operational quality

[Epic #10](https://github.com/Xsamii/geoassets/issues/10) · Feature: F-09 · Phase: After BA approval

| User story | Tasks |
|---|---|
| [US-09-01: Receive trustworthy save and conflict outcomes](https://github.com/Xsamii/geoassets/issues/71) | [T-09-01-01: Deliver approved failure, retry and concurrent-edit behaviour](https://github.com/Xsamii/geoassets/issues/72)<br>[T-09-01-02: Verify interruption and concurrency scenarios end to end](https://github.com/Xsamii/geoassets/issues/73) |
| [US-09-02: Validate performance, accessibility and operating readiness](https://github.com/Xsamii/geoassets/issues/74) | [T-09-02-01: Define measurement conditions and operational/security recommendations](https://github.com/Xsamii/geoassets/issues/75)<br>[T-09-02-02: Execute quality checks and capture acceptance evidence](https://github.com/Xsamii/geoassets/issues/76) |
