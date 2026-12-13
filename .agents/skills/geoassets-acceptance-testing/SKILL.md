---
name: geoassets-acceptance-testing
description: Verify authorized GeoAssets deliverables against their actual acceptance criteria and report evidence, failures and unrun requirements without confusing prototypes or packaging checks with application acceptance.
---

# Acceptance verification — GeoAssets adapter

## Project bindings

Read [acceptance criteria](../../../docs/Acceptance-Criteria.md), [traceability](../../../docs/Traceability-Matrix.md), [decisions](../../../docs/Decision-Register.md), [approvals](../../../docs/Approval-Checklist.md) and the affected story. The project-specific coverage/examples live there and in [Product Design](../../../docs/product-design/README.md), rather than being repeated in this workflow.

## Reusable workflow

1. Name the artifact and claim being verified: document, design prototype, implemented application or release. Select checks that can actually prove that claim and respect its authorization.
2. Map each mandatory criterion to an independent expected value, fixture, action, assertion and evidence. Preserve PASS, FAIL, BLOCKED, NOT RUN and NOT APPLICABLE. A failed/unrun mandatory criterion is not complete; do not infer overall readiness from a subset passing.
   An approved exception cannot make an unmet mandatory criterion complete. Only an explicit Business Owner scope decision with updated specification, acceptance criteria and traceability can change mandatory scope; preserve the original unmet result.
3. Use real persistence/integration checks for constraints, concurrency and repeat-operation guarantees; service/API checks for authorization; and browser checks for visible journeys. Do not claim backend protection from hidden buttons or geographic accuracy from a schematic map.
4. For browser review, use appropriate permitted tooling and the included [Playwright guidance](../playwright-cli/SKILL.md) where applicable. Keep executable assertions, isolated test identities and evidence. A recording or screenshot alone is not application acceptance. Inspect significant visual states as well as automated assertions.
5. Compare conditions with the project measurement plan before performance claims. Report the actually tested runtime/browser/device, real versus mocked dependencies, and every uncovered mandatory part. Do not invent an SLA, statistical definition, cost or effort value.
6. Link criterion → Test ID → Run ID → result/evidence → defect → fix → retest. Keep failed history. Reopen affected readiness if a regression invalidates it; never weaken an approved expectation to match the defect.
7. Use [verification-before-completion](../verification-before-completion/SKILL.md) for the final claim. Technical results cannot supply missing Business Owner approval. If the application is absent, application acceptance remains NOT RUN even when its prototype works.

Portable process definitions live in [LIFECYCLE-CORE](../../../docs/process/LIFECYCLE-CORE.md). Project-specific bindings may change without altering the verification principles. Behavioural Skill assessment is separate from packaging integrity and must record limitations, review/rework time and actual resource data when available.
