# R0.1 delivery candidate

This package contains compiled API and frontend files, runtime container definitions and the pinned Saudi boundary with its ODbL notices. It is a candidate, not an accepted release. No database, accounts, passwords or TLS private keys are included.

Requirements: Docker with Compose, permitted image downloads, and PowerShell7 for the optional development certificate generator. The API uses .NET10 runtime images; PostgreSQL18/PostGIS18-3.6 and Caddy2 use the existing approved local topology. Container startup/parity remains to be verified on a host where these services can run.

1. Extract the ZIP and enter its single candidate directory. Copy `.env.example` to `.env`; set `POSTGRES_PASSWORD` to a new random hexadecimal password. Keep `.env` private.
2. Supply matching trusted localhost TLS files as `.local/tls/localhost.crt` and `.local/tls/localhost.key`. For development only, `pwsh scripts/new-local-certificate.ps1` creates these files without installing trust. Certificate trust requires the operator's normal approved setup; do not disable validation.
3. Run `docker compose build`, then `docker compose up -d db api web`.
4. Initialize the dedicated candidate DB explicitly: `docker compose run --rm api --migrate`, then `docker compose run --rm api --import-boundary`.
5. In the terminal, set `GEOASSETS_ADMIN_USERNAME`, `GEOASSETS_ADMIN_FULL_NAME` and `GEOASSETS_ADMIN_PASSWORD` (15–128 Unicode scalars) to your chosen test administrator. Run `docker compose run --rm -e GEOASSETS_ADMIN_USERNAME -e GEOASSETS_ADMIN_FULL_NAME -e GEOASSETS_ADMIN_PASSWORD api --provision-admin`. No default account exists. Remove these environment values after provisioning.
6. Open `https://localhost:8443`. Verify `/health/live` and `/health/ready` through that same origin. Login and perform a category → asset → search → map/details journey. Use synthetic data.

Optional viewer: set `GEOASSETS_USER_USERNAME`, `GEOASSETS_USER_FULL_NAME`, `GEOASSETS_USER_PASSWORD`, `GEOASSETS_USER_ROLE=viewer`, then run `docker compose run --rm -e GEOASSETS_USER_USERNAME -e GEOASSETS_USER_FULL_NAME -e GEOASSETS_USER_PASSWORD -e GEOASSETS_USER_ROLE api --provision-user`.

Stop with `docker compose down`; preserve named volumes. Do not delete or replace existing viewing data. No production migration is performed. Default clean tiles require provider configuration for deployment; real-provider authentication/availability is not established by this package. Accounts, device checks, performance conditions and required R0.1 acceptance remain recorded separately on GitHub issues104–110 / PR108. Full-product photos, asset editing/deletion, complete user administration and combined filters are deferred.

To rebuild from the repository, install the lockfile dependencies using Node24 `npm ci` in frontend and restore the API with .NET10, then run `pwsh scripts/build-r01.ps1`. Optional `-Dotnet` and `-Node` accept installed executable paths. Builds create unique directories and ZIPs under dist and preserve earlier candidates. manifest.json hashes the candidate contents; it is an integrity inventory, not a signature or acceptance certificate.
