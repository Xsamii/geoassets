# Local Claude implementation team — SRC-14

Authorized by [SRC-14](../sources/Client-Claude-Multi-Agent-Authorization.md); existing G3/R0.1/search decisions and mandatory evidence remain unchanged. This is a concrete delegation binding for the existing delivery plan, not a new estimate or scope baseline.

## Coordinator and workers

The main local Claude session coordinates at most three workers using its Agent tool. Invoke only `geo-backend`, `geo-frontend`, and `geo-qa`. Workers have no Agent tool and must not delegate recursively. Models inherit the main session; no paid provider/account switch or speed/cost claim is supplied. The outer Codex assistant reviews progress when access permits; no claim of unattended Codex supervision after its turn ends is made.

| Owner | Exclusive write area | Responsibility |
|---|---|---|
| Main Claude coordinator | Root build/configuration, shared contracts, docs/implementation/Progress.md and integrated evidence ledgers | Foundation, ownership/dependency scheduling, contract decisions within approved scope, integration and actual result review |
| geo-backend | backend/ and its local tests | .NET API, schema/migrations, identity, retries, PostGIS/location/proximity/query |
| geo-frontend | frontend/ and its local tests | React/TypeScript/Vite/Leaflet screens, locale, coherent list/map and search |
| geo-qa | tests/ and assigned ignored artifacts/qa/ outputs | Independent integration/security/spatial/browser/performance tests and read-only application review |

These directories follow existing proposed solution boundaries. Before first dispatch, the coordinator creates the shared foundation, freezes the approved API baseline and assigns exact package/task IDs and file paths. Do not move existing files without inspecting them. Root lockfiles/settings and contracts have one writer. Workers return results; only the coordinator updates common status/evidence. The outer assistant retains ownership of approval-source files and Claude-Launch.json.

## Operating sequence

1. Read current authorization, Skills and R0.1 task specifications. Inspect uncommitted work and runtime readiness. Never repeat G3 approval requests.
2. Complete the coordinator-owned R01-01 foundation/contracts slice, then dispatch bounded backend/frontend/test-authoring work that is actually independent. Do not start every dependent package simultaneously.
3. Give every worker a task contract: existing package/parent IDs, observable outcome, FR/BR/AC, exact owned paths, dependencies, independent tests and returned evidence. State explicitly which source-authoring work can overlap and which real runs must wait.
4. Serialize dependency installation, schema/runtime changes and all shared integration/build/browser/load checks through one coordinator-held check slot. No live shared test candidate may be modified during its check; pause authors or use isolated candidate copies within the repository. A written mock test is not a real-run result.
5. Integrate and review returned changes. Confirm actual commands/results rather than accepting worker claims. Send defects to the owning worker and rerun affected checks. Calibrate after verified slices without overwriting historical estimates.
6. Keep full-product deferred scope, physical device/security/human/UAT decisions and release authorization unmet until actually satisfied. Never equate all workers finishing with acceptance.

Remote Control remains disabled in project settings. Use normal auto-mode permissions and the host sandbox; never bypass a denial or the network domain policy. The coordinator cannot contact Claude from the present allowed-domain set until legitimate access to `api.anthropic.com` is provided. Authentication/feature services may also require approved domains according to the actual failure and official network documentation; do not promise one domain suffices for every login feature. Existing sign-in is reused without reading/exporting credentials.

## Configuration versus execution

Agent files and launcher wiring are configuration only. Before reporting successful execution, observe actual worker dispatches and bounded application changes/checks. No multi-agent application execution has yet been verified. Historical 31.75-hour/two-agent forecast is not an estimate for this one-coordinator/three-worker arrangement; the requested 16-hour target remains unsupported.

Official configuration reference: https://code.claude.com/docs/en/sub-agents.
