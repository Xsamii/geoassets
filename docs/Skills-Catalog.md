# GeoAssets implementation and verification skills

**Current stage:** SRC-05 permits Engineering Planning in parallel with Product Design visual review; implementation requires explicit engineering approval. Current evidence includes PD design runs and a cross-project self-review; no application acceptance or causal saving is claimed.

Reusable principles are separated from project facts: [lifecycle core](process/LIFECYCLE-CORE.md) vs [GeoAssets profile](process/DELIVERY-LIFECYCLE.md); five general-purpose Skills plus two project adapters linking current BA/approvals instead of duplicating mutable business rules. The documented local adaptations/hashes changed; upstream sources and licenses remain pinned. No new stage-specific Skills were added. Historical pending-BA statements below describe earlier pack revisions.

**Added:** 13 December 2026. These skills prepare future delivery; they do not approve BA, select the architecture, implement the app or demonstrate that its tests pass.

Project-local, discoverable skill directories are in [`.agents/skills`](../.agents/skills). [AGENTS.md](../AGENTS.md) explains scope and routing. No global skill directory, plugin hooks, browser profile or application runtime was changed to install this pack.

## Selected skills

| Skill | Use in GeoAssets | Source and treatment |
|---|---|---|
| [geoassets-implementation](../.agents/skills/geoassets-implementation/SKILL.md) | Deliver an approved story with FR/BR/AC traceability and GeoAssets-specific invariants | Project-authored; no framework selection implied |
| [geoassets-acceptance-testing](../.agents/skills/geoassets-acceptance-testing/SKILL.md) | Verify implemented behaviour, including permissions, geography, concurrency, language and failures | Project-authored adapter for the existing acceptance criteria |
| [aspnet-core](../.agents/skills/aspnet-core/SKILL.md) | Framework implementation, identity, data, integration testing and operations guidance **if ASP.NET Core is selected** | [OpenAI skill](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/aspnet-core), unchanged with its bundled references/assets/license; Apache-2.0 |
| [playwright-cli](../.agents/skills/playwright-cli/SKILL.md) | Inspect UI, generate executable tests, run/debug suites and capture browser evidence | [Microsoft skill](https://github.com/microsoft/playwright-cli/tree/9d4d8e9a9070b2cb3438e64477b2f2674f52bce0/skills/playwright-cli), unchanged with all references; upstream root LICENSE added; Apache-2.0 |
| [test-driven-development](../.agents/skills/test-driven-development/SKILL.md) | Meaningful failing test → focused change → regression verification | Adapted from [Superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills/test-driven-development), MIT |
| [systematic-debugging](../.agents/skills/systematic-debugging/SKILL.md) | Reproduce, trace cause, test a hypothesis, fix and verify | Adapted from [Superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging), MIT |
| [verification-before-completion](../.agents/skills/verification-before-completion/SKILL.md) | Support completion claims with actual scoped evidence | Adapted from [Superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills/verification-before-completion), MIT |

## Research and selection

The web search covered the official OpenAI skills collection, Microsoft's Playwright skill, Superpowers development/testing workflows and Anthropic's webapp-testing skill. Selected files were inspected from pinned GitHub revisions rather than installed through a third-party marketplace or popularity ranking.

- OpenAI's ASP.NET skill matches the previously suggested backend, but remains conditional because no technical stack is approved.
- Microsoft's skill includes [running/debugging suites](../.agents/skills/playwright-cli/references/playwright-tests.md), [test generation](../.agents/skills/playwright-cli/references/test-generation.md), request mocking and traces. It fits browser-level verification without requiring a separate Python browser harness.
- Superpowers contributes the test-first, diagnosis and evidence workflows. The full plugin and its hooks, automatic orchestration and delegation workflows were not installed.
- [Anthropic webapp-testing](https://github.com/anthropics/skills/tree/main/skills/webapp-testing) was considered but not installed: it overlaps the selected Playwright workflow and introduces a separate Python harness. This is a fit decision, not an assertion that the skill is unsafe.
- Framework-specific React/PostGIS skills were not guessed or installed from unverified collections. GeoAssets test guidance covers those risks conditionally; actual framework/tool choices wait for approved design.

## Adaptation record

The two OpenAI/Microsoft skill bodies remain upstream copies. The three Superpowers entrypoints were rewritten for this repository; they are not presented as unmodified upstream skills:

- Removed blanket instructions to delete existing implementation and restart solely because test order differed. Retained test-first behaviour for meaningful business changes and regression tests for defects.
- Removed compulsory permission rounds for ordinary documentation/configuration checks and ritual reruns after valid evidence. Relevant checks still run against the final affected state.
- Removed unresolved `superpowers:` runtime/plugin dependencies; cross-skill links point to included local skills. No delegation is required by the pack.
- Replaced fixed retry-count escalation with evidence-based investigation and escalation of real business/architecture decisions.
- Kept TDD's `writing-good-tests.md` reference, adapting its mention of the absent writing-skills plugin. Optional upstream debugging scripts/examples/references were not copied because the local debugging skill is self-contained.
- Added project-specific approval, scope, traceability and evidence boundaries in the two authored skills and AGENTS.md.

All adapted Superpowers directories contain the original MIT license. The manifest preserves the upstream commit and original SKILL.md hash as well as hashes of the installed files. Project-authored skills carry no newly granted blanket license over the client's documents.

## Setup and use

1. Open/reload a Codex session rooted in this checkout so it discovers `.agents/skills`. These are repo-local skills, not a global installation. Discovery conventions in other agents may differ; they can read the SKILL.md paths explicitly.
2. During BA, use the analysis documents and approval record. Installing this pack permits tooling preparation, not application delivery.
3. After required BA and explicit Engineering Planning & Technical Specification approval, invoke `$geoassets-implementation` with the story/task identifier and the approved scope.
4. To verify an implemented story, invoke `$geoassets-acceptance-testing` with its AC references, app/test environment and test identities. Existing authorization is preserved; an unresolved DR is reported rather than silently decided.
5. Use `$systematic-debugging` for a demonstrated defect and `$verification-before-completion` before technical completion claims.

Examples of future requests:

```text
Use $geoassets-implementation for US-02-03 after checking its approval and DR dependencies.
Use $geoassets-acceptance-testing to verify AC-18 and AC-19 on the authorized test environment.
Use $systematic-debugging to investigate the failing last-active-administrator concurrency check.
```

### Runtime prerequisites — not installed by this change

- ASP.NET guidance requires the selected .NET SDK and the application's approved dependencies once that stack is chosen. Read version guidance in context; verify current versions rather than treating a dated upstream example as a platform decision.
- Browser testing requires Node/npm, the chosen Playwright CLI/test-runner version and relevant installed browser binaries. Microsoft's snapshot documents global `playwright-cli` or local `npx playwright cli` (Playwright 1.59+ for that local interface). Check installed versions/help before using snapshot-specific switches such as `--debug=cli`. Do not run `npm install -g ...@latest` merely because it appears in an example.
- No `package.json`, `.NET` application, Playwright browser installation, database or test suite is created here. Set up those dependencies in the approved delivery stage with versions appropriate to the project.
- Upstream examples use Bash and sometimes browser-profile attachment. Translate commands to the actual shell and follow environment/browser-tool rules. Prefer isolated test sessions, and do not use broad close/kill/delete-data commands against unrelated user sessions.

## Verification and updating

[`.agents/skills.lock.json`](../.agents/skills.lock.json) records upstream commits, licenses, local adaptations and per-file SHA-256 values. Run:

```powershell
py -3.13 scripts/verify-skills.py
py -3.13 -m unittest discover -s scripts/tests -v
```

Python 3.10+ is sufficient; `python scripts/verify-skills.py` is equivalent where `python` is the configured interpreter. The verifier uses only the Python standard library. It validates the installed file inventory, checksums, required entrypoints and license paths. It does not execute skill instructions, application code or browser sessions.

The five verifier tests use temporary fixtures to check a valid inventory, changed bytes, a missing license, an unlisted file and a path outside the skill directory. They do not modify the installed pack.

Skill frontmatter is also checked during preparation with the skill-creator validator. A local temporary tooling environment was used for PyYAML; it is not an application dependency. Validation of packaging is not an application test result or a claim of a full security audit.

To update an imported skill: inspect the candidate commit and license, use the skill-installer helper with an explicit commit into a staging directory, review changes and references, apply/document local adaptations, refresh only the intended manifest entries and file hashes, then rerun validation. Do not refresh hashes automatically merely to hide unexpected file changes. Do not install repository-wide hooks or silently replace the approved architecture.

## v0.3 behavioural evaluation and lifecycle clarification

Historical BA preparation note below; BA v0.3 is now approved in SRC-04. The current G3 comparison is linked at the end of this catalogue.

DR-01 through DR-10 are now approved in SRC-03, while BA phase approval remains pending. The two GeoAssets-authored skills were updated to the new field/search/password/growth requirements; upstream copies remain pinned and unchanged. See [behavioural evaluation](process/SKILL-EVALUATION.md), [delivery lifecycle](process/DELIVERY-LIFECYCLE.md) and [time records](process/TIME-TRACKING.md). No independent skill-output benchmark, application acceptance or time/cost saving has been established by packaging tests.

## Design reference used in PD v0.2 (not an installed eighth Skill)

At the user's request, [Taste](https://www.tasteskill.dev/) and `design-taste-frontend` 2.5.1 were read at [commit 952435f](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill), MIT. Applied selectively to the operational map dashboard: neutral surfaces, consistent spacing, live product UI, touch controls and viewport review. Marketing heroes, mandatory effects and suppression of simulation disclosures conflict with this review prototype's purpose and were not adopted. No upstream gate was run or reported PASS; no Taste code/assets were vendored and the seven installed Skills/lock hashes are unchanged. See [design revision](product-design/Product-Design.md) and practical evaluation EV-PD-03.

## SRC-05 adaptation and current-source check

Two intended local changes: acceptance-testing and verification-before-completion explicitly forbid treating an approved exception as satisfaction of a mandatory failed/unrun requirement. Their entrypoint hashes were updated; other files/licenses/upstream pins are unchanged. Engineering alternatives used ASP.NET reference guidance conditionally; its March2026 statement that .NET11 is preview is historical. The December2026 official support policy supersedes that fact; no silent upstream rewrite. See Solution-Design.md and EV-ENG-01/EV-REUSE-01.

## SRC-08 — reusable task specifications and bounded comparison

One intended adapter change references [TASK-TECHNICAL-SPEC](process/TASK-TECHNICAL-SPEC.md) before authorized coding: method/components/contracts/security/transactions/dependencies/independent tests/Done and explicit estimate dimensions. Only the geoassets-implementation entrypoint hash was refreshed; upstream pins, licences and total seven Skills/38files are unchanged. [Actual paired planning exercise](process/evaluations/TaskSpec-Comparison-02/README.md) preserves raw with/without outputs, predeclared rubric, observed intervals and limitations. It supports bounded reuse; no implementation benchmark or time/cost savings claim.
