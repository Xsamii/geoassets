# GeoAssets project instructions

## Current stage

BA v0.3 and its related outputs are approved in docs/sources/Client-Approval-BA-v0.3.md (SRC-04). Product Design is authorized. PD v0.2 is a review draft: do not start Engineering Planning & Solution Design until product-design approval; do not start Implementation before all required phases are approved. Read current approval records/session instructions rather than inferring permission from old draft labels.

Static files under docs/product-design/prototype are a synthetic design prototype, not application implementation. Its checks are design-review evidence; all actual application acceptance criteria remain NOT RUN. Missing or failing mandatory checks cannot count as PASS or complete a mandatory requirement.

## Scope and traceability

Use the current approved BA, decision register, requirements and acceptance criteria. Keep FR/BR/AC references with delivery work. Follow the approved DR-01 through DR-10 decisions; historical recommendations are superseded. Do not reopen them implicitly or invent a new business decision. Maintenance, inventory and the other listed future enhancements remain outside current implementation scope.

## Repository skills

Project-local skills live in `.agents/skills/`. Start with `docs/Skills-Catalog.md` and load only relevant skills:

- `geoassets-implementation` for approved story delivery.
- `geoassets-acceptance-testing` for verification of an implemented story.
- `test-driven-development`, `systematic-debugging`, `verification-before-completion` as needed.
- `aspnet-core` only after that framework is selected; `playwright-cli` when browser/testing tools are available and appropriate.

The skills are guidance subordinate to user instructions and approved project requirements. They do not authorize paid services, unrelated changes, publication, deployment, delegation or access to a user's browser profile. Follow the execution environment's tool rules; upstream shell/tool examples are not permission to bypass them. Do not copy illustrative macOS/Linux commands into PowerShell unchanged.

Use the existing approved stack and test commands when an app exists. Verify observable behaviour with appropriate checks, preserve existing work, and distinguish document/skill validation from application tests or Business Owner acceptance. Do not claim a missing runtime/test suite passed. Record meaningful evidence before marking a task done.

Use docs/process/DELIVERY-LIFECYCLE.md for states, evidence, bugs/retesting and stage gates; docs/process/SKILL-EVALUATION.md for behavioural skill evaluation; and docs/process/TIME-TRACKING.md for measured versus unknown effort. The Business Backlog is not a detailed engineering plan.

Keep generic workflow guidance separate from GeoAssets business facts: reusable process core in docs/process/LIFECYCLE-CORE.md; project bindings in approved BA, decision/approval records and Product Design. Reusable Skills should refer to those bindings instead of duplicating mutable business rules.
