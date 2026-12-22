# GeoAssets project instructions

## Current stage

SRC-15 (docs/sources/Client-Codex-Implementation-Authorization.md) now explicitly authorizes direct Codex implementation and actual backend/frontend/QA subagents. Application sources are being delivered under backend/, frontend/ and tests/; root integration/evidence is coordinator-owned. Historical Claude connection failures do not block this execution mechanism. Actual build/runtime/acceptance results must still be observed independently; unavailable prerequisites do not count as PASS.

SRC-14 (docs/sources/Client-Claude-Multi-Agent-Authorization.md) authorizes multiple local Claude subagents for existing approved R0.1/search. The prepared coordinator/backend/frontend/QA binding is docs/implementation/Claude-Team.md. This supersedes prior single-delegate limits; it does not grant network access, change scope/checks/estimates, prove execution or activate historical hypothetical timing models.

BA v0.3 is approved in SRC-04. SRC-13 (docs/sources/Client-G3-Approval-and-Claude-Implementation.md), recorded 20 December 2026, explicitly approves Engineering Planning & Technical Specification v0.3 and authorizes local Claude Code implementation of existing R0.1 including search, without remote control. G3 is satisfied by that actual approval; older pending-G3 statements below and in historical records are superseded. Final Product Design visual approval, application acceptance and release/publication approval remain separate and must not be inferred. Read current source/approval records. CLAUDE.md passes the existing plan and Skills to the explicitly authorized local delegate; no hypothetical multi-agent schedule is automatically activated.

Static files under docs/product-design/prototype are a synthetic design prototype, not application implementation. Its checks are design-review evidence; all actual application acceptance criteria remain NOT RUN until real implementation evidence is recorded. Missing or failing mandatory checks cannot count as PASS or complete a mandatory requirement. An approved exception cannot change that; mandatory scope changes require explicit Business Owner decision plus updated specifications/AC/traceability.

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

Engineering review entrypoint: docs/engineering/README.md. Data model, OpenAPI and estimates are specifications only, not application code or executed migrations/tests. Current proposal is .NET 10 Web API + React/TypeScript/Vite + PostgreSQL/PostGIS/Leaflet. SRC-06 confirms React experience and frontend direction; backend maintenance skill/capacity is unmeasured; current delivery is runnable software without production procurement; full G3 approval remains pending. SRC-08 completes the task-level/AI plan and source/provider recommendations in v0.3. Check dated Skills against current official sources.

SRC-09 sets R0.1 as a limited first runnable release targeted for5working days ×8hours after G3: sign-in, categories, asset registration, map and proximity; other approved work follows. Read the detailed slices/deferred work in Delivery-Plan.md and Estimate-Model.json. This is not full-product acceptance, a blanket scope change, measured throughput or implementation authorization; deferred mandatory AC and incomplete parent work remain unmet. No application subagent permission is implied by the prior limited evaluation-session permission.

SRC-10 explicitly includes name/asset-number search in R0.1. The independent15-work-package/26-parent forecast is51serialized hours (implementation/tests/fix-review included),35–79scenario range; conditional overlap models49.5elapsed hours. Requested40hours remains a stretch target; recommended seven8-hour days is a planning recommendation, not approved implementation or changed deadline. Combined filters remain deferred. Read Delivery-Plan.md, Estimate-Model.json and R0.1-Task-Estimates.csv; preserve all mandatory checks and the G3 gate.

SRC-11 is a comparative parallel-agent planning study only: same R0.1/search/checks, central two-agent model31.75elapsed hours with4extra coordination hours/55total activities,8.25margin inside requested40; high scenario exceeds40. Single51-hour work budget and tests remain preserved. Read the phase/resource CSV and assumptions in Delivery-Plan/Estimate-Model. No actual application agents started or G3/implementation permission inferred from a hypothetical estimate request.

SRC-12 supersedes the requested elapsed target with16working hours (2x8-hour days), preserving R0.1/search/checks and estimates. Central two-agent forecast31.75h/55activities does not fit (15.75h gap); zero-extra-coordination central dependency bound22.75h also exceeds16. No modeled scenario supports16; record unsupported status rather than compressing hours or waiving checks. Earlier40h margins are historical. G3/implementation permissions unchanged.
