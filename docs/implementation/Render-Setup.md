# Render demo deployment

Prepared for the owner's 23 December 2026 request. Scope: existing R0.1 foundation,
F-01 authentication, F-02 registration, F-03 categories, F-04 search, F-05 map and
F-06 proximity. No business scope or unmet acceptance criterion is changed.

## Resources and behavior

The root `render.yaml` creates two free resources in Frankfurt:

- `geoassets`: Docker web service building the real React app and .NET 10 API.
  Caddy serves React and proxies `/api` and `/health` to the loopback-only API.
  Browser and API share one HTTPS origin, preserving Secure/HttpOnly cookies and CSRF.
- `geoassets-db`: PostgreSQL 18, private connections only. Schema migrations enable
  PostGIS and pg_trgm. No existing local database, local accounts or assets are uploaded.

Render provides the public HTTPS certificate; no local certificate upload is needed.
The Render-only Caddy config handles edge-terminated HTTPS. It trusts private upstream
proxies, parses client IPs from right to left and forwards a single client IP. ASP.NET
trusts only this loopback proxy. Verify the actual edge/client IP chain after deployment;
do not reuse this HTTP ingress config as a general public server outside Render.

Before opening the API listener, opt-in `GeoAssets__InitializeOnStart=true` runs the
existing migrations, imports the checksum-pinned Saudi boundary, and provisions the
chosen administrator only when no active administrator exists. A PostgreSQL advisory
lock serializes overlapping deploy initialization. Existing administrator passwords
are never reset by a redeploy. Failed bootstrap fails readiness rather than hiding errors.

## Deploy from your repository

1. Commit/push the project sources and the deployment files to a GitHub/GitLab/Bitbucket
   repository accessible to Render. Confirm `frontend`, `backend`, `infra/render`,
   the design-system files and `docs/engineering/evidence/boundary-source` are included.
   Keep `.local`, `.env`, credentials, build output and private certificates excluded.
2. In [Render](https://dashboard.render.com), select **New → Blueprint**, connect the
   repository and select its actual branch. Use `render.yaml` at the repository root;
   keep Root Directory empty (the Docker build needs the whole project context).
3. Enter the three prompted values for the web service:

   | Variable | Value |
   | --- | --- |
   | `GEOASSETS_ADMIN_USERNAME` | Your chosen login: 3–30 ASCII letters, digits, `.`, `_`, `-` |
   | `GEOASSETS_ADMIN_FULL_NAME` | Administrator display name, 1–100 Unicode scalars |
   | `GEOASSETS_ADMIN_PASSWORD` | A unique password, 15–128 Unicode scalars |

   Database credentials are generated and wired through `fromDatabase` automatically.
   Never paste them into Git. No public database IP access is required.
4. Review the two **Free** resources and create the Blueprint. No paid plan is selected.
   The first Docker build installs locked npm dependencies and restores .NET dependencies.
   Bootstrap creates a fresh schema/reference/admin; it does not copy the local data.
5. Wait for **Live** and open the service's `https://…onrender.com` URL. No custom domain
   is required. Verify `/health/live` and `/health/ready` both return 200.
6. Sign in with the chosen account, create a category, register a synthetic asset inside
   Saudi Arabia, then search and open its map/details. Verify invalid API routes return
   JSON/401 rather than HTML. Verify a direct frontend route reload still shows the app.
7. Remove the three `GEOASSETS_ADMIN_*` secrets from the web service after successful
   initial provisioning. Existing accounts remain in PostgreSQL. Provision future users
   using the documented explicit command, not by expecting these values to reset accounts.

`autoDeployTrigger: off` keeps future web deploys manual. After an approved code update,
use **Manual Deploy → Deploy latest commit**. Explicit Blueprint syncs can also apply
configuration changes. No push, remote resource creation or publication is performed
merely by adding these repository files.

## Map providers

The existing clean basemap uses Stadia Maps; authorize the generated Render hostname
with that provider if required by its plan. Streets uses OSM and Satellite uses Esri;
their attribution/access/usage requirements still apply. Provider availability on the
public hostname must be verified; a green service health check does not test map tiles.
See `frontend/README.md` for existing map configuration.

Optional `VITE_CLEAN_TILE_URL`, `VITE_CLEAN_TILE_ATTRIBUTION`, `VITE_TILE_URL` and
`VITE_TILE_ATTRIBUTION` build arguments are accepted by the Render Dockerfile. Set the
corresponding Render environment variables before a rebuild when using an approved
alternative. Frontend values become public JavaScript; never put private keys there.

## Free-tier limits and data

- Free Render PostgreSQL has 1 GB and expires after 30 days. It becomes inaccessible;
  after a further 14-day upgrade grace period Render deletes it. Export required data
  while it is accessible or explicitly choose a paid database before expiry.
- Free web services sleep after 15 idle minutes and can take about a minute to wake.
- The free container filesystem is ephemeral. Data Protection keys in `/app/keys` may
  disappear on restart/redeploy, requiring users to sign in again. Database records
  remain until database expiration/deletion. This setup is a demo, not a production
  continuity/backup guarantee; persistent key storage and backup policy are separate work.
- No persistent disk or paid resource is configured. Existing local/QA data is untouched.

To migrate existing viewing data later, arrange an explicit backup/import and verify
schema/boundary compatibility first. This setup intentionally initializes a fresh DB.

## Verification

Local builds, configuration checks and isolated bootstrap integration are recorded in
`Render-Verification.md`. Docker image build/boot and real Render edge/DB/provider checks
must be observed on an available Docker/Render host; they are not implied by local builds.
Missing mandatory application acceptance remains unmet; this preparation is not release acceptance.

Official references checked 23 December 2026:
[Blueprint specification](https://render.com/docs/blueprint-spec),
[Docker](https://render.com/docs/docker),
[free limits](https://render.com/docs/free),
[PostgreSQL extensions](https://render.com/docs/postgresql-extensions),
[Caddy proxy trust](https://caddyserver.com/docs/caddyfile/options).
