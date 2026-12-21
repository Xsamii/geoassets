# GeoAssets — local Claude implementation entrypoint

Read `AGENTS.md` and `docs/sources/Client-G3-Approval-and-Claude-Implementation.md` first. SRC-13 explicitly approves G3 and authorizes this local Claude Code implementation; older pending-G3 text is historical. Product Design visual approval and release/UAT acceptance remain separate.

SRC-14 (`docs/sources/Client-Claude-Multi-Agent-Authorization.md`) now expressly authorizes multiple local Claude subagents. Read `docs/implementation/Claude-Team.md` and coordinate only the three project workers `geo-backend`, `geo-frontend` and `geo-qa` with disjoint ownership. This supersedes older single-delegate/no-extra-agents instructions, not business scope or test requirements. Only the main Claude coordinator may dispatch them; workers do not delegate further.

## Required context

Read `docs/Skills-Catalog.md`, then apply these existing Skills by reading their files directly (do not assume another agent's slash-command discovery):

- `.agents/skills/geoassets-implementation/SKILL.md`
- `.agents/skills/test-driven-development/SKILL.md` and its `writing-good-tests.md` when authoring tests
- `.agents/skills/aspnet-core/SKILL.md` for the now-approved backend
- `.agents/skills/verification-before-completion/SKILL.md`
- `.agents/skills/geoassets-acceptance-testing/SKILL.md` for actual acceptance work
- `.agents/skills/systematic-debugging/SKILL.md` for demonstrated failures
- `.agents/skills/playwright-cli/SKILL.md` only when appropriate tools are available

Authoritative business context: `GeoAssets-Business-Analysis-v0.3.md`, `docs/Decision-Register.md`, `docs/Acceptance-Criteria.md`, `docs/Traceability-Matrix.md`.

Authoritative implementation context: `docs/engineering/README.md`, `Delivery-Plan.md`, `R0.1-Task-Estimates.csv`, `Task-Specifications.md` / `.json`, `Task-Plan.csv`, `Solution-Design.md`, `Data-Model.md`, `Geography-and-Storage.md`, `openapi.json` and `Test-Cases.csv` (all under `docs/engineering/`). Read existing task contracts before their slices. Existing FR/BR/AC and parent task identifiers must be retained.

## Execution

Implement R0.1 now, rather than producing another plan-only response. Work through R01-01–R01-15 in dependency order. Begin with a toolchain/runtime inventory and the runnable foundation/test-environment slice under existing T-09-02-01; then schema, sign-in/roles, categories and the remaining slices. Inspect uncommitted changes and preserve them.

R0.1 includes sign-in/logout and live authorization; bilingual category creation/editing; no-photo asset registration with immutable number/time; valid Saudi point admission; real proximity checks and explicit warning continuation; safe retry/no duplicated creation; coherent map/list/details; name/asset-number search; bilingual pilot flows and Riyadh dates; failure UX; integration/security/browser/performance evidence and runnable handover. Read the detailed release boundary for exact subcases. Combined category/status/date filters, photo workflows, complete user administration and other listed full-product work remain deferred, not PASS.

Use .NET 10 Web API + React/TypeScript/Vite + PostgreSQL/PostGIS + Leaflet as approved. Reuse actual design tokens and existing pinned boundary/license artifacts. Do not substitute mock geometry, SQLite or static prototype checks for real PostGIS/API/application evidence. Verify dated framework guidance against official documentation when needed.

The user reported a toolchain-probe permission prompt in their interactive session and asked the coordinator to handle execution. Use one simple command per tool call in the existing repository working directory: `dotnet --list-sdks`, `node --version`, `npm --version`, `psql --version`, `docker --version`, `git --version`. Collect each exit/result independently; do not chain them with `;`, `&&`, grouped commands or nested shells. This is ordinary command simplification, not authority to evade a denied action. The launcher selects Claude's normal `auto` permission mode; classifier checks and the host sandbox remain enforced. If auto mode is unavailable, report the actual fallback/denials. Repository `.claude/settings.json` disables Remote Control and its startup connection. Do not enable `/rc` or modify user-wide settings.

Keep code and project-local dependencies inside this repository. No remote control, desktop/browser automation, remote/cloud execution, agents beyond the SRC-14 team, paid procurement, global/system installers, security-setting changes, credentials inspection, production databases, publication or deployment. Do not bypass tool permissions, the network policy or seek elevation. Do not change system PATH or user-wide Claude configuration. Use only the existing signed-in Claude account; if authentication or account limits prevent execution, report them honestly.

If a prerequisite is missing or a command is denied, preserve NOT RUN/BLOCKED for affected checks, record the precise dependency and continue independent authorized work. Do not silently switch stacks or describe source code as runnable without actual successful checks. Never delete existing working code to manufacture test-first order. Do not change approved definitions or time estimates merely to make checks green.

## Evidence and handoff

Maintain `docs/implementation/Progress.md` with current package/parent IDs, changes, exact commands/results, missing prerequisites and next action. Record observed start/end UTC intervals separately from estimates. All mandatory AC begin NOT RUN; only actual complete subcase evidence can advance them. Required human/security/device/UAT decisions must remain pending until supplied by a person. Do not claim deployment, full-product completion, 16-hour feasibility, or that local tracking changed GitHub.

The coordinating assistant owns approval-record updates and the launch receipt; you own application implementation and `docs/implementation/Progress.md`. Avoid concurrent rewriting of approval/history files. No git commit/push or remote tracker mutation is needed for this handoff.
