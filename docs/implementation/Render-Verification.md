# Render preparation verification — 23 December 2026

Scope: preparation of existing R0.1 for a Render demo. No remote resources were created,
no Git push was made and no application acceptance/release status was upgraded.

| Check | Observed result |
| --- | --- |
| Frontend TypeScript `tsc --noEmit` | PASS |
| Frontend Vite production build | PASS, 122 modules |
| Existing Node client/map/architecture/harness/reporter checks | 21 PASS, 0 fail/skip |
| Existing independent .NET domain checks | 16 PASS, 0 fail |
| .NET API + hosting checks Release build | PASS, 0 warnings/errors |
| .NET API Release publish | PASS |
| Blueprint YAML parse/resource wiring | PASS; not official Render schema/API validation |
| Structured PG settings, credential escaping, explicit connection-string precedence, missing-setting rejection | 3 PASS |
| Fresh real PostgreSQL18/PostGIS migration/boundary/admin initialization | PASS |
| Repeated and overlapping initialization | PASS: one administrator, unchanged password hash, one active pinned boundary |
| Real HTTP API smoke using trusted loopback forwarded HTTPS | PASS: readiness, Secure cookie issuance, login/session, JSON API fallback, missing-CSRF rejection |
| Docker image build/boot and shell/Caddy runtime validation | NOT RUN: Docker/Caddy absent; official Caddy download blocked by host DNS |
| Render schema validation, edge routing/client-IP chain, cloud DB/provider/browser smoke | NOT RUN: no Render deployment performed |
| Full mandatory application/UAT/release acceptance | Remains incomplete; unchanged prior limitations |

Executed with prepared local .NET10/Node24 and a newly created isolated
`geoassets_render_*` database in the existing QA PostgreSQL cluster. Only the test-owned
API/server processes were stopped afterward; the new test database was retained.
No local viewing database was migrated/exported. Public map providers were not exercised.

Evidence: [bootstrap checks](../quality/evidence/RENDER-20261223/hosting.log),
[HTTP smoke](../quality/evidence/RENDER-20261223/smoke.log),
[observed run metadata](../quality/evidence/RENDER-20261223/results.json).

The first normal restore failed because the machine NuGet configuration referenced an
absent local feed and nuget.org was unreachable. The subsequent build used existing
cached packages via `dotnet restore tests/GeoAssets.HostingChecks --source .local/nuget
-p:NuGetAudit=false`, then `dotnet build ... -c Release --no-restore`. This is a local
verification workaround, not a committed audit suppression. Fresh online restore and
container parity still need verification on Render/a Docker host.

Reproduce the committed hosting checks with a fresh dedicated database and explicit
`GEOASSETS_HOSTING_TEST_ISOLATED=YES`, database name `geoassets_render_*`, documented PG
settings, `GeoAssets__BoundaryPath`, writable `GeoAssets__KeyDirectory` and chosen
`GEOASSETS_ADMIN_*` test credentials. Run `dotnet run --project tests/GeoAssets.HostingChecks
-c Release`. Without the isolation acknowledgement, configuration checks run but real
integration reports NOT RUN and exits 2. Never point it at an existing live database.

Repository changes are reviewable preparation. Free-tier expiry, transient Data Protection
keys and map-provider hostname setup are described in [operator steps](Render-Setup.md).
Measured active effort, cost, tokens and future throughput remain unknown.
