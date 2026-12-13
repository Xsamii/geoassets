# GeoAssets project instructions

## Current stage

Business Analysis v0.2 is a review draft. Read `docs/Approval-Checklist.md` and current session decisions before application work. Do not start Product Design or Implementation until Business Owner approval is actually recorded. Skill research, documentation and repository-tooling preparation are permitted current work; installing skills does not change approval state.

## Scope and traceability

Use the current approved BA, decision register, requirements and acceptance criteria. Keep FR/BR/AC references with delivery work. Do not silently adopt pending DR recommendations. Maintenance, inventory and the other listed future enhancements remain outside current implementation scope.

## Repository skills

Project-local skills live in `.agents/skills/`. Start with `docs/Skills-Catalog.md` and load only relevant skills:

- `geoassets-implementation` for approved story delivery.
- `geoassets-acceptance-testing` for verification of an implemented story.
- `test-driven-development`, `systematic-debugging`, `verification-before-completion` as needed.
- `aspnet-core` only after that framework is selected; `playwright-cli` when browser/testing tools are available and appropriate.

The skills are guidance subordinate to user instructions and approved project requirements. They do not authorize paid services, unrelated changes, publication, deployment, delegation or access to a user's browser profile. Follow the execution environment's tool rules; upstream shell/tool examples are not permission to bypass them. Do not copy illustrative macOS/Linux commands into PowerShell unchanged.

Use the existing approved stack and test commands when an app exists. Verify observable behaviour with appropriate checks, preserve existing work, and distinguish document/skill validation from application tests or Business Owner acceptance. Do not claim a missing runtime/test suite passed. Record meaningful evidence before marking a task done.
