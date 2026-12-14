---
name: geoassets-implementation
description: Deliver an authorized GeoAssets story using reusable requirement-to-evidence workflow and the current project approval records. Use for application delivery only after its required gates.
---

# Approved-story delivery — GeoAssets adapter

## Project bindings

- [Business baseline](../../../GeoAssets-Business-Analysis-v0.3.md), [decisions](../../../docs/Decision-Register.md), [approval record](../../../docs/Approval-Checklist.md).
- [Current product design](../../../docs/product-design/README.md), [traceability](../../../docs/Traceability-Matrix.md), [Business Backlog](../../../docs/Project-Backlog.md).
- Domain facts belong in these project records; do not duplicate thresholds, account rules or mutable phase status in the reusable workflow.

## Reusable workflow

1. Identify the requested work item, its observable result and requirement/rule/acceptance references. Read actual current approvals: an earlier phase approval does not authorize a later gated stage. Preserve authorization already supplied by the user.
2. If the requested implementation is gated, finish independent authorized analysis/design/preparation and identify the real gate; do not request approval already recorded. Resolve an actual business ambiguity through its owner, not an implicit change.
3. Use the selected architecture and repository conventions. Load framework guidance only when it matches that selected stack; the presence of a Skill does not select technology.
4. Before coding, complete/review the existing task contract with the [reusable task specification method](../../../docs/process/TASK-TECHNICAL-SPEC.md): concrete method/components, data/API references, validation/security, transactions/concurrency/errors, dependencies, independent tests/Done and explicit estimate units. Keep domain facts in project bindings. Split oversized work into reviewable slices under its existing item; do not create a Skill/document per task. A written specification is not an executed check or gate approval.
5. Implement one cohesive authorized behaviour with meaningful checks via [test-driven-development](../test-driven-development/SKILL.md). Exercise real constraints at relevant integration boundaries instead of proving a fake enforces itself.
6. Investigate failures with [systematic-debugging](../systematic-debugging/SKILL.md). Verify with [geoassets-acceptance-testing](../geoassets-acceptance-testing/SKILL.md), report evidence and unresolved mandatory checks, and update linked work/defects/retests truthfully.

This workflow does not itself authorize publication, deployment, paid services, delegation, scope expansion or live-data mutation. To reuse elsewhere, replace only the project bindings and preserve the source/licensing records for any imported Skills.
