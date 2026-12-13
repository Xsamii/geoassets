---
name: geoassets-acceptance-testing
description: Verify an implemented GeoAssets story against approved acceptance criteria using business-rule integration tests, API authorization checks and real-browser journeys, with clear evidence and blocked outcomes.
---

# Verify a GeoAssets implementation

Read the story/task, [acceptance criteria](../../../docs/Acceptance-Criteria.md), [traceability](../../../docs/Traceability-Matrix.md), [decisions](../../../docs/Decision-Register.md), and [approval](../../../docs/Approval-Checklist.md). Preserve the current/future scope split. DR-01 through DR-10 are approved, but BA v0.3 still awaits phase approval. If there is no implemented app, report that implementation tests are not runnable; document/skill validation is a different result.

## Build a focused acceptance inventory

For each applicable AC, record: approved expected behaviour, fixture, action, assertion, test layer and evidence. Use real independent expected values. Mark undecided behaviour **blocked**, not passed or assumed. Cover success, rejection, relevant boundaries, role restrictions and the exceptions the change can affect.

| Business area | Essential checks |
|---|---|
| Accounts — AC-01 to AC-09 | Username/password matching, stopped accounts, no self-signup/permanent account deletion, protected-request authorization, immediate role revocation, self-edit safeguards and last-admin concurrency |
| Assets — AC-10 to AC-19 | Mandatory fields, generated immutable values under concurrent creates, text/file boundaries, repeated names, three conditions, photo removal/replacement, confirmation and soft-delete exclusion |
| Categories — AC-20 to AC-23 | Two required unique names, rename without changing relationships, referenced-category deletion including historical soft-deleted assets, simultaneous delete/create |
| Search/map — AC-24 to AC-29 | Approved bilingual matching examples and date semantics, combined filters, aligned list/map results, overlapping points, valid/invalid/boundary Saudi locations |
| Proximity — AC-30 to AC-33 | Independent fixtures below/at/above 10 metres, same category only, nondeleted/out-of-service inclusion, self-exclusion, edit recheck and intentional warning bypass |
| Indicators/language — AC-34 to AC-41 | Reconciled global counts, refresh, empty state, RTL/LTR, device-local preference, unchanged raw asset text and Saudi local-day display |
| Failures — AC-42 to AC-48 | Approved map/photo/check outages, stale edit, unknown save result, repeated same operation, deleted record and changed permissions |
| Quality — AC-49 to AC-55 | Documented performance conditions, supported browser/device matrix, basic accessibility and operational/security recommendations and documented 250-account/50,000-asset growth evidence within scope |
| Additional fields/password scope — AC-56/57 | Username 3–30 and specified characters, required Full Name <=100, category names <=50, image <=5,000,000 bytes, no required username change/forced first-login password change/self-service recovery |

## Match the test to the risk

- Use real persistence integration tests for uniqueness, last-admin preservation, category references, concurrency, soft-delete visibility and agreed repeat-operation behaviour. An in-memory fake that cannot enforce the production constraints is insufficient evidence.
- If PostGIS is selected later, test geographic queries against PostGIS. Use independently checked fixtures rather than deriving expected distances with the same production helper. Keep the inclusive <=10-metre business threshold explicit when discussing numeric tolerances.
- Exercise authorization through service/API requests as well as the interface. For role change or stopping, reuse an already-open session and test its next protected request.
- Use [playwright-cli](../playwright-cli/SKILL.md) for browser inspection, test generation, traces and debugging. Read its [test guide](../playwright-cli/references/playwright-tests.md) and [generation guide](../playwright-cli/references/test-generation.md) only as needed. Retain executable assertions in the project's established test suite; a click recording alone is not a test.
- Test RTL/LTR, images, failure messages and keyboard access on representative desktop/mobile viewports. Clearly distinguish emulation/WebKit from testing actual Safari on a supported OS. Claim only the combinations exercised.
- Use controlled local/test fixtures for failures and independent test users. Do not use a live user's profile, expose saved authentication state or mutate actual organizational records merely to demonstrate tests. Mock external outages where appropriate, while labeling mocked versus real evidence.
- Keep <=3-second page and <=2-second search/filter targets tied to the agreed engineering measurement plan: data size, concurrency, devices, network, timing endpoints and cache state. Do not invent an SLA or substitute an unapproved percentile definition.

## Report

Use [verification-before-completion](../verification-before-completion/SKILL.md). Provide tested commit/environment, FR/AC-to-test mapping, command/method, passed/failed/skipped counts, blockers and sanitized evidence paths. Do not close Business Owner approval based on technical results. When a result fails, investigate with [systematic-debugging](../systematic-debugging/SKILL.md); do not weaken approved assertions to match the defect.

Use the lifecycle registers to link AC → Test ID → Run ID → evidence → Bug → fix → retest. Reopen affected story/feature readiness when a verified regression invalidates Done. Packaging integrity checks are not behavioural skill evaluation; follow docs/process/SKILL-EVALUATION.md and record real review/correction time without inventing historical effort.
