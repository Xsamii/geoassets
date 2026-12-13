# Reusable delivery lifecycle core

This document contains portable workflow rules. Project names, thresholds, approvals, identifiers, scope and technology choices belong in a project profile. Copying a method never supplies missing authorization.

## Stage gates

Analysis defines requirements/acceptance; Product Design defines journeys, presentation and visible states; Engineering Planning & Solution Design selects and justifies technical mechanisms and a delivery/test plan; Implementation realizes the authorized plan; Release verifies a specific version and its operating/delivery conditions.

Use actual current approvals; do not ask again because an old template says draft. An earlier stage approval does not authorize later gated work. A prototype is design evidence, not proof of real persistence, security or performance.

The project profile records whether product-design review must finish before engineering planning or may continue in parallel. Follow the owner's explicit transition rule; do not infer design approval from permission to plan engineering. Business-analysis approval precedes product design; Engineering Planning & Technical Specification approval precedes Implementation. Record subsequent changes with source and history.

## States and completion

| State | Meaning |
|---|---|
| Backlog | Recorded, not ready |
| Ready | Scope, outcome, evidence, dependencies and gates satisfied |
| In Progress | Authorized work actually underway |
| In Review | Output awaiting required review, not implicitly accepted |
| Blocked | Named unmet dependency/decision with an owner or evidence needed |
| Done | Level-specific completion criteria and evidence satisfied |

Closed issue and Done should agree. Cancellation is Not planned with a reason. Resolve an obsolete blocker and check the next gate; do not start all descendants automatically.

Task: bounded output, relevant review and evidence. Story: required tasks and mandatory criteria satisfied, relevant integration/authorization/error cases checked, defects resolved/retested or explicit authorized exceptions. Feature/Epic: required stories and shared criteria fulfilled; closed task counts are insufficient.

Separate business review, design prototype completion, technical app verification and Business Owner acceptance. Reopen readiness if a regression or change invalidates the evidence.

## Evidence and mandatory checks

Source/change → Feature → Story → Task → requirement/rule → criterion → Test ID → Run ID → result/evidence → defect → fix commit → retest.

PASS, FAIL, BLOCKED, NOT RUN and NOT APPLICABLE are distinct. Failed/unrun mandatory checks cannot count as PASS or complete a requirement. A subset green cannot establish readiness of the whole artifact. Automated and visual/manual checks have separate scopes; retain failures and state what is unverified.

An approved exception never converts an unmet mandatory criterion to PASS, Done or readiness. A mandatory scope change requires an explicit Business Owner decision and updated specification, criteria and traceability; a waiver in a test report is insufficient. The original unmet result remains visible. Exceptions for nonmandatory limitations are identified separately and cannot erase a mandatory denominator.

## Defects and changes

Classify actual problems as product/design defect, harness/environment fault or requirement change. Record affected work/criterion, environment/commit, reproduction, expected/actual and sanitized evidence. Link the fix, repeat the failing check and relevant regressions, then close with results. If it recurs, reopen and preserve history; invalidate affected work without reopening unrelated features.

Do not invent defects or runs to demonstrate the workflow. A real harness fault is evidence but not automatically an application bug. Changes need a source, impact, decision and synchronized documentation/backlog/tests while retaining IDs/history.

## Progress, effort and release

Keep a Business Backlog distinct from later engineering tasks/estimates. Report phase outputs, verified stories/features, mandatory-criterion coverage, blockers and retested defects separately, with scope/denominator changes explicit.

Record rework, human review, tool/wait, elapsed/active effort with provenance; missing time or cost is not zero or an invented measurement. Release needs the authorized version/scope, accepted mandatory evidence, no unresolved blockers, known limitations/approved exceptions, appropriate operating/rollback guidance and actual delivery/publication authorization. Preparing a release does not itself authorize publication or deployment.
