# Run the R0.1 implementation locally

This is application source delivery in progress, not an accepted release. See [Progress.md](Progress.md) for observed builds/tests and unmet acceptance. Approved pilot scope and deferred work remain in the existing engineering plan. No default administrator credentials or public signup is shipped.

## Prerequisites and configuration

Use Docker with Compose for the isolated stack, or .NET 10 SDK, Node 24 LTS build tools and a dedicated PostgreSQL 18/PostGIS instance for direct development, matching ED-01. Network permission is required for legitimate NuGet/npm/container downloads. Project-local .NET 10.0.405 and Node 24.24.0 now build the sources; the observed direct database is PostgreSQL 18.7/PostGIS 3.7.0. Docker/Compose parity with the specified 18-3.6 image remains unverified. Historical missing-tool observations are retained in Progress.md.

Run `scripts/check-environment.ps1` for a read-only toolchain inventory. It exits nonzero when requirements are missing; this is not an application test.

1. Copy `.env.example` to `.env` and choose a unique database password. For this Compose connection-string example use a newly generated hexadecimal database password (no semicolon or substitution characters). Application account passwords follow the approved backend policy; do not reuse the DB password.
2. If `.local/tls/localhost.crt` and `.local/tls/localhost.key` already exist from preparation, use those matching files. Otherwise run `scripts/new-local-certificate.ps1` with PowerShell 7 to generate a 30-day localhost certificate/key under ignored `.local/tls/`. The script refuses to overwrite existing files and does not install anything into a trust store. Keep the private key private. For a locally trusted test certificate supply it in the same filenames instead, without committing keys.
3. Run `docker compose build` and inspect actual build results. Then `docker compose up -d db api web`. The database is a dedicated named volume with no published DB port; API traffic reaches the host only through the HTTPS frontend at `https://localhost:8443`. The container proxy has an explicitly assigned IP trusted by the API for forwarded HTTPS scheme; arbitrary forwarded headers are not trusted. If the default dedicated subnet conflicts with an existing local network, configure `GEOASSETS_SUBNET` and an in-subnet `GEOASSETS_PROXY_IP` together in `.env`; do not use a blanket trusted-proxy setting.
4. Initialize explicitly: `docker compose run --rm api --migrate`, then `docker compose run --rm api --import-boundary`. Set `GEOASSETS_ADMIN_USERNAME`, `GEOASSETS_ADMIN_FULL_NAME` and `GEOASSETS_ADMIN_PASSWORD` in your local terminal environment, then run `docker compose run --rm -e GEOASSETS_ADMIN_USERNAME -e GEOASSETS_ADMIN_FULL_NAME -e GEOASSETS_ADMIN_PASSWORD api --provision-admin`. The `-e NAME` form reads the terminal environment; Compose's `.env` interpolation file alone does not export variables into your terminal. Follow `backend/README.md` for the corresponding .NET commands. Supply credentials through the environment, not shell arguments or committed settings. Starting containers alone does not create a known administrator password or complete acceptance.
5. Visit `https://localhost:8443`. A self-signed certificate is not automatically trusted. The API uses Secure/HttpOnly authentication cookies; use the same HTTPS origin. No insecure-cookie workaround is supplied.

Compose references the existing full boundary snapshot and ODbL notices read-only. Basemaps include a clean no-label default, OSM Streets and Esri Satellite; see frontend/README.md for attribution/provider configuration and unresolved production authentication. Do not run load/prefetch/offline tile requests against public providers. Browser tests use local diagnostic tiles. The web container builds the real React source; it does not serve the synthetic design prototype.

For direct development follow `backend/README.md` and `frontend/README.md`. Set the Vite HTTPS certificate/key and API proxy target as documented. API 401/403/404 responses must remain API JSON rather than fall through to the frontend shell.

## Verification and shutdown

Run the frontend's real `npm test`, `npm run typecheck` and `npm run build` once dependencies are available, plus backend `dotnet build` and its checks. Follow `tests/README.md` for guarded real local API/PostGIS tests. Missing/skipped mandatory checks remain NOT RUN and block readiness; unit/client helpers cannot establish DB/security/browser/performance acceptance. Only use a dedicated explicitly acknowledged test database and separately provisioned fixture users.

`docker compose down` stops the local services while preserving the named database volume. No recursive data-delete command or live-server migration is required by these instructions. No publication, paid hosting or production deployment has been performed.
