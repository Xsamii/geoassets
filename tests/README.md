# R0.1 executable verification

## Architecture regression checks

Run `node --test tests/architecture.test.mjs` from the repository root after structural changes. These checks protect dependency direction, frontend public feature entrypoints and the existing backend endpoint declarations/wiring. They inspect source structure, not runtime security or persistence. See [code structure and alternatives](../docs/engineering/Code-Structure.md) and [22 December refactor evidence](../docs/quality/evidence/STRUCTURE-20261222/results.json).

## Reusable component browser checks

`node tests/browser/run-components.mjs` runs only the synthetic component fixture with the installed, pinned Playwright1.58.2 runner and fresh Chromium contexts. Start `node tests/browser/serve-components.mjs` on its dedicated127.0.0.1:5178 port (override with `GEOASSETS_COMPONENT_PORT`), set `GEOASSETS_COMPONENT_URL` to its exact `http://127.0.0.1:<port>/tests/fixtures/map.html` URL, and point `PLAYWRIGHT_BROWSERS_PATH` to the already installed local browsers when necessary. This separate Vite host has no API proxy and rejects ordinary app routes/modules; the normal application's HTTPS development host is unchanged. The fixture renders the actual reusable React components with synthetic unrelated datasets and no app login/API. No packages or browsers are downloaded by the runner.

HTTP is limited to this loopback component fixture, which sends no application credentials. Existing real application/API HTTPS tests remain unchanged. Tile requests are fulfilled locally and all other external requests are blocked. These checks exercise map-instance isolation, colocated selection, literal popup labels, map navigation/click callbacks, remount cleanup and shared form submission semantics. They do not prove real providers, application persistence/authentication, all browsers/devices, geographic thresholds or full acceptance. The component spec is excluded from the default `*.spec.mjs` application suite and has its own config/results under `artifacts/qa/components`.

These tests exercise real configured services. They do not mock application persistence, prove a missing runtime, or replace all 57 acceptance criteria. Exact FR/AC/TC subcases are named in each test. No package installation is required: Node 20.16+ standard library only.

## Test-harness checks

`node --test tests/harness.test.mjs`

Four harness-only tests use a deliberately synthetic local HTTP server to verify cookie capture, explicit CSRF-header omission, cross-origin credential protection and redirect refusal in the test client. Their PASS means the **test client** behaved correctly; it is not application/API/database/TLS/acceptance evidence. This harness fixture is never substituted for the real API suite below.

## Real API suite

`node tests/run-api.mjs`

The runner returns **exit 2 / NOT_READY** if any selected mandatory case is skipped, including the exact-10m fixture. An unconfigured run sends no requests, reports all cases NOT RUN, and is not an application PASS. An actual failed assertion returns a failing exit code.

Run only against an isolated synthetic local test database, never production or a reused personal database. The suite limits its base URL to HTTPS loopback, requires an explicit isolation acknowledgement, writes unique categories/assets, and intentionally retains them for review. Reset/dispose the isolated database after review. There is no destructive automatic cleanup. Prepare an active administrator and viewer using controlled local provisioning; do not ship default passwords.

Set the following environment variables in the terminal running the tests:

| Variable | Required value/purpose |
|---|---|
| GEOASSETS_API_URL | Trusted HTTPS local API origin, for example `https://localhost:7443` |
| GEOASSETS_TEST_DATABASE_ISOLATED | `YES` only after verifying this instance points to a disposable synthetic test DB |
| GEOASSETS_TEST_ADMIN_USERNAME / GEOASSETS_TEST_ADMIN_PASSWORD | Locally provisioned administrator credentials |
| GEOASSETS_TEST_VIEWER_USERNAME / GEOASSETS_TEST_VIEWER_PASSWORD | Locally provisioned read-only user credentials |
| GEOASSETS_EXACT_10M_FIXTURE | Path to separately reviewed JSON described below |

Use a development TLS certificate trusted by Node, e.g. provide its reviewed CA through `NODE_EXTRA_CA_CERTS` at process startup. Never disable certificate verification. Passwords are read from environment and omitted from diagnostic messages; do not paste them into reports.

The exact-10m file is `{ "expectedMetres": 10, "origin": [longitude, latitude], "target": [longitude, latitude], "provenance": "independent tool/version/method and reviewed numeric precision" }`. It must describe reviewed WGS84 points inside the actual Saudi boundary; merely writing this JSON does not validate precision. The tests use an independent WGS84 meridian integration for 9.9m/10.1m, but those cases cannot complete the exact-10m AC. No extra tolerance is added to the business threshold.

Coverage includes anonymous/role/CSRF/cookie protection; category trimming, Unicode bounds, uniqueness and stale updates; no-photo registration; immutable server metadata; concurrent replay/no duplicate writes; changed-payload key reuse; known/unknown durable outcomes; outside-boundary rejection; nearby warning/continue; cross-category exclusions; out_of_service participation; full name/number query consistency and Arabic/English/literal-wildcard search; logout revocation.

Not supplied by this suite: actual browser/mobile/visual tests, load measurements, full Saudi on-boundary/island coverage, fault injection for unavailable proximity/DB/response loss, live role-revocation races and every independent Arabic normalization group. Asset editing/deletion, complete user administration, photos, combined filters and other deferred full-product criteria remain unmet. API case success covers its selected subcases only.

## Supplementary PostGIS mechanics

22 December harness correction: the existing coordinator PG18 instance uses55438. This port is now accepted only with `GEOASSETS_TEST_DATABASE_ISOLATED=YES`, `PGHOST=127.0.0.1`, and a `PGDATABASE` beginning `geoassets_qa_`. Legacy55432 configuration remains supported. Set `GEOASSETS_PSQL_PATH` to the project-local PostgreSQL18 executable. A real rerun passed all5 checks on18.7/PostGIS3.7, without skips; these limited mechanics still do not complete geographic exact10m/application acceptance. Never use the viewing DB for QA.

`node --test tests/postgis/spatial.test.mjs`

Use only the coordinator-owned temporary cluster: `PGHOST=127.0.0.1`, `PGPORT=55432`, `PGDATABASE=<isolated name>`, `PGUSER=<isolated local role>`, `GEOASSETS_TEST_DATABASE_ISOLATED=YES`. `GEOASSETS_PSQL_PATH` optionally specifies the installed psql executable; the default looks for PostgreSQL 16 under Program Files. No existing server is started, stopped or changed by these tests. SQL is read-only, fixture rows use CTEs, and real connection failures fail rather than skip after configuration.

These tests prove limited installed PostGIS mechanics on the reported runtime: 9.9/10.1 geography thresholds, exact inclusive planar 10m operator semantics, synthetic covers-boundary semantics and category/deleted/self selection. They **do not prove application SQL is wired correctly**, independently validate the application's metre accuracy, validate the Saudi dataset, or satisfy the approved PostgreSQL 18 runtime gate. The planar 10m test does not complete geographic AC-30. A default unconfigured `node --test` run can exit 0 with skips; inspect its skip counts and never call that readiness PASS.

## Render hosting checks

`GeoAssets.HostingChecks` verifies structured PG settings/credential escaping and existing
connection-string precedence, then (only with `GEOASSETS_HOSTING_TEST_ISOLATED=YES` and a
fresh `geoassets_render_*` database) real first/repeated/concurrent bootstrap. See
[`Render-Verification.md`](../docs/implementation/Render-Verification.md) for setup and
observed results. Missing integration prerequisites exit 2, not PASS. Docker and actual
Render deployment require separate execution.
