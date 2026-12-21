# R0.1 implementation progress

Latest owner-requested rerun: [RERUN-20261221](../quality/evidence/RERUN-20261221/results.json), tracked [#109](https://github.com/Xsamii/geoassets/issues/109). Both builds PASS; client/harness14 and domain16 PASS. API0 PASS/22 environment fetch failures/1 SKIP; PostGIS5 SKIP; browser45 discovered0 executed. Dedicated PG18 startup was denied local socket binding; browser preflight found unavailable services and Firefox launch failure. Certificate remains untrusted. Required integration/visual retest remains blocked; prior successes are historical, not fresh PASS. No full AC completed.

## Current recovery status - 21 December 2026

Palette follow-up under #105: after the owner reported remaining color differences, the forced-light scheme was changed to the prototype's `light dark` behavior. Sidebar, cards, toolbar/popovers, focus/selection, status indicators, login decorations and Leaflet UI now use unchanged shared design tokens. Markers use SVG CSS classes so system palette changes apply without rebuilding the map. Primary-button hover retains the correct action color. Node24 build passed; actual port5173 stylesheet/map-module probes confirm the new source is served, and API readiness remains200. [PAL-20261221 report](../quality/evidence/PAL-20261221/results.json) records this newer source snapshot. Two literal light/dark computed-color browser definitions (10 project instances) were discovered but NOT_RUN due to the existing trusted-HTTPS block; the color repair is not a visual PASS. Earlier REC source hashes and counts remain historical, rather than being overwritten to imply a rerun.

Source and evidence review: [draft PR #108](https://github.com/Xsamii/geoassets/pull/108). The preserved checkpoint and subsequent repair are separate commits. All 101 uploaded file blobs were independently matched against local content on readback; review refinements are tracked separately. The PR is not merged or accepted.

[Recovery #104](https://github.com/Xsamii/geoassets/issues/104) tracks UI #105, environment #106 and evidence #107 under [SRC-16](../sources/Client-Implementation-Recovery.md). The prototype sidebar, split sign-in layout, separate asset list and inline selected-asset preview have been translated into the real React app. Owner amendments retain floating icon map controls, current-result statistics, navigation animation and a default clean basemap. This presentation slice awaits browser/owner verification; R0.1 is not complete.

Observed checks: Node 24 frontend build passed; 14 client/harness/reporter tests passed; 16 independent domain fixtures passed after restoring their missing assets file. A real isolated PostgreSQL 18.7/PostGIS 3.7 QA API run passed 22 cases with one mandatory exact-10m fixture skipped, returning NOT_READY. Viewing API/frontend returned HTTP 200. [Run report](../quality/evidence/REC-20261221/results.json) and [ledger](../quality/Test-Runs.csv) record digests, scope and limitations. Viewing data was preserved; QA uses a separate database.

Pinned Playwright and five browser projects are installed/discoverable. **Browser execution remains NOT_RUN**: Windows denied the explicitly approved existing localhost certificate import; the user then chose to continue with browser testing blocked. TLS verification remains enabled. Added regressions cover navigation, live preview, roles, responsive RTL/LTR and draft preservation, but were not executed; no pre-fix red or post-fix green browser run is claimed. Discovery's misleading PASS message was fixed and checked with independent reporter tests. Exact-10m, physical devices, performance, real clean-provider checks, Compose parity, #97 and release approval remain outstanding. No full mandatory AC is marked PASS.

Earlier sections below are historical observations, including prerequisites since installed and initial Claude handoff failures. They do not supersede this current status.

## Local viewing startup - 21 December 2026

The user's request to start the application now has observed local runtime evidence. Project-local tools under ignored `.local/` supply .NET SDK 10.0.405 and PostgreSQL 18.7; the local spatial runtime reports PostGIS 3.7.0. This viewing setup is distinct from the Compose specification's `18-3.6` image and is not acceptance of that deployment configuration. The frontend currently runs on the host's Node 20.16.0, rather than the selected Node 24 build baseline.

- Frontend dependency installation and `npm run build`: completed successfully (TypeScript and Vite).
- API package restore: completed using the official NuGet feed and project-local package/HTTP/scratch caches, avoiding a nonexistent machine-configured local package source. API `dotnet build --no-restore`: zero warnings and zero errors.
- A new dedicated PostgreSQL cluster under `.local/pg18-data` listens only on `127.0.0.1:55438`, with SCRAM authentication. Existing PostgreSQL installations and databases were not used. The downloaded PostGIS bundle's main libcurl required absent DLLs; its self-contained GUI libcurl from the same bundle supplied the working local dependency. `postgis_full_version()` executed successfully, with PROJ network access reported off.
- Database `geoassets_local`: the application's versioned EF migration, pinned Saudi boundary import, and explicit local administrator provisioning completed. Generated credentials remain in ignored `.local/viewing-account.json`; no credentials are included in this evidence.
- API `https://localhost:7043/health/live` and `/health/ready`: HTTP 200, reporting live and ready. Frontend `https://localhost:5173`: HTTP 200. The frontend process trusts the local API certificate through `NODE_EXTRA_CA_CERTS`; outbound proxy certificate verification remains enabled.
- Actual same-origin HTTPS requests through the frontend verified CSRF retrieval (200), anonymous session rejection (401), administrator sign-in (200), authenticated session retrieval, and category retrieval (200).

These are local startup and HTTP smoke checks. Full API/spatial/concurrency/browser/device/performance acceptance, visual approval, and release/publication remain separate and are not established by this run. Services run in dedicated terminal sessions; no Windows service, production deployment, or paid infrastructure was configured.

### Requested Makkah demo data and map view

The user subsequently requested dummy assets in Mecca and a map view on them. Using the real authenticated API and its CSRF/idempotency protections, four explicitly labelled demo categories and 12 fictional assets (GA-1 through GA-12) were created in the dedicated local database: street lights, waste bins, wayfinding signs and water valves, including all three condition values. Their points span longitude 39.8160–39.8720 and latitude 21.4090–21.4315. Every asset carries a synthetic-data note; normal server boundary validation applied. An actual name-search request returned all 12 persisted records.

The frontend now starts its map in Makkah and fits changed result coordinates with padding and a maximum zoom of 16. Language changes and unchanged results retain the user's viewport; explicit point selection retains priority. Registration coordinate defaults now also use Makkah while still requiring explicit location selection. `npm run build` and all seven existing client tests passed. Visual browser verification was blocked by `ERR_CERT_AUTHORITY_INVALID` on the existing self-signed localhost certificate; that check is not recorded as PASS. Reloading the running frontend retrieves the seeded data.

### Requested basemaps, row focus and map tools pane

The user's follow-up requests add a docked tools pane beside the map, stacking below it on narrow screens: zoom in/out, full extent of current results, selected-asset zoom, Streets/Satellite basemaps, condition/selection legend, fullscreen where supported, metric scale, center coordinates, zoom level and asset count. Selecting a list row now zooms to level 17, highlights its marker and opens its popup while keeping the map visible; an explicit Details button retains the existing dialog. Repeated selection works after manual panning, and late detail responses are invalidated when a row is selected. Basemap changes replace only the tile layer, retaining the current view and asset overlays. Street tiles retain existing configuration; Satellite uses Esri World Imagery with attribution taken from its actual REST metadata.

Observed checks on the final source: frontend TypeScript/Vite build passed; all seven existing client unit tests passed with zero skips; updated browser test/helper files passed Node syntax checks; live Vite map module and API readiness returned HTTP 200. A single ordinary Makkah satellite tile returned HTTP 200, `image/jpeg`, 23,159 bytes; no provider load test was run. The existing browser pilot source now covers row focus, navigation/readouts, basemap preservation and the separate Details action, with diagnostic imagery tiles intercepted locally and other external network transfers blocked. Its runner actually reported NOT_RUN because pinned `@playwright/test` is not installed. Browser, fullscreen and responsive visual behaviour remain unverified; these unit/build/source checks do not satisfy those acceptance checks or imply release approval.

## Current execution — SRC-15

**Requested navigation animation:** Full extent and asset/selected-point navigation now use Leaflet `flyToBounds`/`flyTo` with a 0.9-second transition. Reduced-motion preferences select immediate movement instead. Asset popups open after arrival; a newer navigation, manual drag or map cleanup cancels the pending popup callback and stops the prior flight. Final frontend TypeScript/Vite build and all seven existing client tests passed. These checks do not verify animation visually; the previously recorded browser verification limits remain.

**Latest viewing refinement - floating tools and summary cards:** The user clarified that the controls belong on the map and requested statistics above it. The reserved tool column has been removed: the icon toolbar now floats inside the map with a translucent surface, clear space above attribution/scale, and pointer events limited to the actual controls/popovers. Map extent and popup padding account for the overlay on the correct RTL/LTR side. Four cards above the main map derive total/good/maintenance/out-of-service counts from the same complete search snapshot as the list and markers; they are explicitly labelled as current search results, and unavailable initial data shows a placeholder. Existing data was preserved. An authenticated unfiltered API read during verification returned 13 assets: 8 good, 3 maintenance, 2 out of service. The final frontend TypeScript/Vite build and all seven existing client tests passed. These checks and the source change do not establish browser visual acceptance; the previously recorded browser verification limits remain.

**21 December viewing refinement:** The user requested a smaller modern widget pane with icons instead of persistent wording. The former 190-pixel pane is now a 64-pixel rail with consistent SVG line icons, rounded controls, subtle shadows, active states, native hover tooltips, accessible button names and 44-pixel targets. Basemaps, legend and map readouts open on demand in compact popovers; clicking outside dismisses them, and Escape dismisses with focus returned to the trigger. The rail remains beside the map at narrow widths and scrolls internally when needed. Existing zoom, extent, selection, fullscreen, scale and provider attribution remain. Final TypeScript/Vite build and all seven existing client unit tests passed; updated browser source passed syntax validation and the live map module returned HTTP 200. The browser journey was adjusted for icon buttons/popovers and legend keyboard dismissal; it remains NOT_RUN under the previously recorded browser dependency/TLS limits, rather than visual or interaction acceptance.

The user explicitly requested direct implementation with subagents, recorded in [SRC-15](../sources/Client-Codex-Implementation-Authorization.md). Three actual Codex delegates were started: backend (backend/), frontend (frontend/), QA (tests/). The main assistant coordinates integration/root setup and evidence. These are actual delegates in this conversation, not Claude CLI agents or an assumed execution of the historical agent forecast.

Application sources, SQL/bootstrap, API/React flows, guarded integration tests and root local HTTPS/Compose setup have been authored. See [Run-Local.md](Run-Local.md). Actual verification is recorded in the current execution report; source presence never supplies a successful build or acceptance claim. Historical Claude-blocked sections below do not describe the current implementation mechanism.

The current environment reports Node20.16/npm10.8.1, no .NET10 SDK and no Docker command. PostgreSQL16/PostGIS3.4.2 binaries were discovered outside PATH; an isolated scratch initdb attempt stalled at selecting default max_connections and was interrupted (exit1). No existing/live server was used or changed. This did not supply PostgreSQL18 or spatial/API acceptance. Network restrictions and absent cached packages prevent the frontend dependency restore/build. No global runtime installation or permission bypass was attempted.

## Latest direction — SRC-14

The user authorizes multiple local Claude subagents. Three project agent definitions (`geo-backend`, `geo-frontend`, `geo-qa`), a [coordinator ownership/dependency binding](Claude-Team.md), and Agent-enabled launcher wiring are prepared. Each worker reads the existing relevant Skills and approved task contracts; workers cannot delegate. Root/shared files, actual run slots and integration remain coordinator-owned. Remote Control remains disabled. This config has not yet produced any worker execution or application evidence.

The execution network's current permitted-domain list does not include `api.anthropic.com`; no policy bypass or change was attempted. Successful coordinator/worker execution remains blocked on legitimate Claude service connectivity. These three-worker settings do not inherit or establish the historical two-agent 31.75-hour forecast, and do not make the 16-hour target supported.

## Authorization

G3 and local Claude Code implementation are authorized by [SRC-13](../sources/Client-G3-Approval-and-Claude-Implementation.md), recorded 20 December 2026. The approved release boundary is R0.1 including name/asset-number search. Application acceptance and publication remain separate.

## Initial state before Claude launch

- Git working tree was clean before the coordinator recorded SRC-13 and prepared the handoff.
- Claude Code 2.1.270 is installed at the user's `.local/bin/claude.exe` and responds to `--version` / `--help`; no remote control is used.
- Node 20.16.0 and npm 10.8.1 respond. A `dotnet` executable exists, but `dotnet --list-sdks` returned no SDK entries. Docker/psql were not found by `Get-Command`; that does not exclude alternate installations.
- No application source, actual build, real database, application acceptance run or deployment has been verified at handoff preparation.
- Existing 57 application criteria remain NOT RUN. The 16-hour target is still unsupported by the existing estimates.

## Current work

**BLOCKED_BY_EXECUTION_ENVIRONMENT; Claude is not running.** The existing Claude account is signed in. Native background startup failed with EPERM while creating the user-profile `.claude/jobs` directory. A direct, nonpersistent local launch initialized session `afcefa1e-1d57-497f-a579-ee8cbe95f2ec` in the correct repository with normal `acceptEdits` permissions, no MCP servers and no remote control. It emitted seven API connection retries without a model response or application tool call and was interrupted; no application implementation is confirmed.

A separate bounded TCP connection probe to `api.anthropic.com:443` failed with `System.Net.Sockets.SocketException`, code 11001, `No such host is known.` This proves a DNS failure from this execution environment, not a device-wide or service-wide outage. No system/network settings were changed and no permission bypass was attempted. Exact launch observations are in [Claude-Launch.json](Claude-Launch.json); raw local output is under ignored `dist/claude-handoff/`.

The complete plan/Skill handoff is [CLAUDE.md](../../CLAUDE.md). [The local launcher](../../scripts/start-claude-implementation.ps1) is ready; use `-Interactive` in an ordinary local terminal to retain normal permission prompts. The first application slice remains R01-01 under T-09-02-01. All actual application checks and human acceptance remain NOT RUN/pending.

## Handoff verification

- PowerShell parser checked the launcher: PASS, zero parse errors.
- `git diff --check`: PASS.
- `py -3.13 scripts/verify-skills.py`: NOT RUN; no suitable Python runtime. `py --list` reports Python 2.7 only; no new runtime was installed. Existing Skill files were not changed.
- No application build, database test, browser acceptance or release is claimed by these handoff checks.

## Follow-up — coordinator retry after reported interactive permission prompt

The user reported a working interactive Claude session that read context and stopped at a combined toolchain command, with `/rc active` shown in its header, then asked the coordinator to handle execution. This user report is distinct from the coordinator's observed runs; it does not supply application implementation or acceptance evidence. A process/CIM inventory was unavailable to the coordinator; no user session was terminated or remotely controlled.

The coordinator updated the launcher to default to Claude's `auto` permission mode, retaining its permission classifier and host restrictions, and instructed Claude to probe each tool separately in the existing repository directory. No denied command is authorized to be disguised or retried by evasion. `.claude/settings.json` now sets `disableRemoteControl=true` and `remoteControlAtStartup=false` for this project; user-wide configuration is unchanged. The local setting is passed explicitly to the launcher. Official references inspected: https://code.claude.com/docs/en/headless and https://code.claude.com/docs/en/settings-reference.

The modified launcher was actually retried. The CLI reported version 2.1.353, model `claude-opus-5-5` (existing default, not a coordinator model override), session `85e8f7f1-9961-43e3-a8f7-eaf2ed55b0a3`, correct repository cwd, `permissionMode=auto`, and no MCP servers. It emitted five API connection retries without a model response or application tool call and was interrupted (exit 1). A fresh direct API TCP/DNS probe again returned socket error 11001, `No such host is known.` Current status remains **BLOCKED_BY_EXECUTION_ENVIRONMENT; NOT_RUNNING**. The launcher changes do not solve this separate connectivity problem.

Observed follow-up log: `dist/claude-handoff/implementation-20261220T115905105Z.jsonl`. PowerShell syntax parsing, project settings JSON parsing and `git diff --check` passed. This validates the handoff configuration only, not application behaviour or a successful model connection. Use `scripts/start-claude-implementation.ps1 -Interactive` in a local terminal with permitted Claude connectivity if continuing with the local Claude route; no remote control or repeated per-command user approval is intentionally requested by the launcher, but blocked/high-risk operations remain subject to Claude's real permissions.
