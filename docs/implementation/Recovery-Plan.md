# R0.1 recovery — 21 December 2026

Source: [SRC-16](../sources/Client-Implementation-Recovery.md). Workflow: [lifecycle](../process/LIFECYCLE-CORE.md), [task contract](../process/TASK-TECHNICAL-SPEC.md). Recovery [#104](https://github.com/Xsamii/geoassets/issues/104) is In Progress; no release is accepted.

Draft source review: [PR #108](https://github.com/Xsamii/geoassets/pull/108), branch `codex/r01-prototype-recovery`. Preserved source checkpoint `ec96194e20c03edd1aa221a9e157fc960697b836` precedes repair `3b459198ba23acbb1059a72f25603f741ceb4dcd`. GitHub tree readback verified all 101 uploaded file blobs against local Git blob hashes, with zero mismatches. Final ledger/link refinements follow as a separate review commit. No merge, release or GitHub Projects field synchronization is claimed.

## Baseline and preservation

Local base commit: `89c0be80e1e2a959e2f188fc36012750356a794b`. Existing implementation and multiple root changes were uncommitted before recovery. A source ZIP and SHA-256 manifest of 44 implementation/test files were preserved under ignored `.local/recovery-20261221/` before repair. The viewing database remains separate and is not reset or used for destructive/fixture tests. No prior application run is invented from the prototype's DVC runs.

## Bounded task contracts and execution order

21 December follow-up under #105: the owner reports UI colors still differ. Diagnosis: the real app forces `color-scheme: light` while prototype `#design-root` uses `light dark`; stats, toolbar, selected markers and login decorations also use an independent hard-coded palette, and the sidebar lacks the prototype surface. Bounded repair: reuse unchanged shared design tokens for these surfaces, text, focus and condition/selection states; restore system color-scheme behavior; use CSS marker classes so palette changes apply without map reinitialization. Keep layout, map navigation and API/data behavior. Verify Node24 build and live stylesheet delivery; add computed-color browser expectations from the prototype's literal light/dark palette for later trusted-HTTPS execution. Browser visual checks remain blocked by the owner's prior decision; no extra API run or completed visual gate is inferred. Existing estimate ranges remain unchanged; no new deadline is invented.

| Work / existing parents | Outcome and components | Independent checks / completion boundary | Current state |
|---|---|---|---|
| [#107](https://github.com/Xsamii/geoassets/issues/107); #75/#76 | Reconcile SRC-13 approval, current implementation presence, actual run ledgers and incomplete AC. Preserve old history/estimates. | Read back remote updates; keep formal criteria incomplete without full owned subcase evidence. Closing #100 is approval reconciliation only. | In Progress |
| [#106](https://github.com/Xsamii/geoassets/issues/106); #22/#31/#40/#46/#52/#55/#58/#67/#73/#76 | Install pinned runner/browsers in project-local paths; use Node 24; new synthetic QA DB and admin/viewer identities; trusted HTTPS. | Actual API/browser runs, valid TLS, real PostGIS persistence; preserve test and harness failures. Exact-10m, load/physical-device/human coverage remain separate until supplied. | In Progress |
| [#105](https://github.com/Xsamii/geoassets/issues/105); T-05-02-01/#54 and T-08-01-01/#66 | Translate prototype S-01/S-02/S-03/S-04 shell, sidebar, map/results/preview hierarchy and responsive bilingual layout; retain SRC-16 amendments and real API. Components: React shell/login/results/preview, scoped CSS and i18n. | Pre-fix prototype-shell regression; post-fix browser navigation, live preview/details, language/draft retention, 320/390/768/1440 layouts, map/list and tile-failure behaviour. TC-02/28/36/37/38/42/51/52 subcases. Owner visual gate #97 stays separate. | In Progress |

Data/API/security policies remain the existing [task specifications](../engineering/Task-Specifications.md), [OpenAPI](../engineering/openapi.json), BA v0.3 and DR-01–DR-10. Presentation repair must preserve same-origin cookie/CSRF, role enforcement, immutable save/retry payloads, latest-query admission, authoritative geographic checks and durable outcomes. Combined filters, photos, edit/delete, complete user administration and full global dashboard remain outside this pilot; do not add inert controls for them.

The first UI slice is shell/login/map-results parity, not a rewrite of backend business logic. Tests use literal observable expectations from the prototype plus owner amendments, not source-text assertions or mocked security. A real failure is classified as product defect, harness defect or missing environment, linked to its issue, fixed and rerun. A passing subset never closes an entire mandatory AC or parent Story/Feature.

## Verification environment

The local Node 24.24.0 Windows archive was obtained from the official Node release index and verified against its published SHA-256 before extraction. Pinned `@playwright/test` 1.58.2 was installed locally. Browser installation, certificate trust, real test results and runtime differences must be recorded from observed outputs, not this plan.

New QA database: `geoassets_qa_recovery_20261221`, separate from `geoassets_local`. Bootstrap uses the application's versioned migration, pinned boundary importer and explicit synthetic admin/viewer provisioning. Secrets remain only in ignored local configuration/environment. A dedicated API/frontend origin avoids changing the user's viewing session or mutating its dataset. Current PostgreSQL 18.7/PostGIS 3.7 local mechanics are not proof of the Compose `18-3.6` environment or performance acceptance.

## Evidence and estimates

Observed recovery report: [REC-20261221](../quality/evidence/REC-20261221/results.json). API 22 PASS / 1 mandatory skip (NOT_READY); 14 client/harness/reporter checks and 16 independent domain fixtures passed; Node24 frontend build passed. Browser discovery found 35 cases, with zero executed. The owner chose to continue blocked after Windows denied approved certificate trust. No pre-fix red run or post-fix browser PASS is claimed. The UI slice and full acceptance remain incomplete. A misleading discovery PASS reporter message was repaired and checked independently. Remote approval-only #100 is closed; #97 stays open. Source digests and bounded issue updates accompany the draft review; no application parent is closed from subset checks.

Results go to named run artifacts and `docs/quality/Test-Runs.csv`, with exact owned subcases and limitations. `Acceptance-Coverage.csv` remains conservative until complete mandatory evidence exists. Evidence will identify actual file digests, runtime, commands, counts and issue/fix/retest links. GitHub defects remain open when required review or checks are missing.

Existing task forecast ranges remain uncalibrated estimates; they are not compressed or converted to measured work. Recovery starts as an observed combined interval from the first explicit clock observation, 09:58:42 UTC on 21 December; preceding recovery work has no reliable start and remains unrecorded. Active/human time, tokens and cost are unknown rather than zero. No new delivery deadline is promised.
