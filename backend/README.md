# GeoAssets backend — R0.1 implementation candidate

## Current code organization (22 December 2026)

The API is a feature-organized modular monolith: one host, deployment unit, database and migration history. This is an internal refactor of the approved R0.1 surface; endpoint paths, payloads, transaction boundaries and business scope remain unchanged.

| Directory in GeoAssets.Api | Responsibility |
| --- | --- |
| Program.cs | Composition root: register services, handle explicit bootstrap commands, compose pipeline and map feature endpoints |
| Hosting/ | Dependency registration, ordered request pipeline, health routes |
| Features/Auth/ | Authentication endpoints, live-session/CSRF pipeline, Identity store, public auth contracts and administrator access helper |
| Features/Assets/ | Asset endpoints, spatial/database queries, feature contracts and asset-only validation |
| Features/Categories/ | Category endpoints and contracts |
| Features/Operations/ | Existing mutation outcome lookup endpoint |
| Infrastructure/Geospatial/ | Reusable PostGIS WGS84 expressions and active reference-boundary coverage query; no asset policy |
| Infrastructure/Persistence/ | PostgreSQL connection/query adapter, atomic mutation execution, EF migration boundary and versioned migrations |
| Infrastructure/Bootstrap/ | Explicit migration, boundary import and account provisioning commands |
| Shared/Contracts/ | Dependency-free point and boundary-coverage contracts |
| Shared/Validation/ | Shared validation helpers |
| Shared/Serialization/ | JSON defaults and serialization |
| Shared/Errors/ | Common API fault contract |

New endpoints belong to the feature that owns the behavior. Register a new feature explicitly in Program.cs. Do not add business route handlers to the composition root. Shared must not depend on feature or persistence namespaces; feature imports are explicit rather than globally exposed. GlobalUsings.cs imports only Shared. The persistence adapter currently retains the existing feature row mappings; splitting those into per-feature repositories is a later step when use cases justify it, without introducing a generic repository layer or a second transaction boundary. Features still share the current database and approved cross-feature references; folder boundaries are not independent services or separate assemblies.

The initial migration identifier, namespace, embedded SQL resource and schema are preserved at Infrastructure/Persistence/Migrations/InitialSchema.cs. GeoAssets.DomainChecks links Shared source files plus the independent asset-only AssetRules file instead of the former monolithic Contracts.cs. Existing build/bootstrap commands below remain valid.

### Reusing backend functionality

`Infrastructure/Geospatial/PostgisSql` supplies parameterized WGS84 point/geography expressions already used by the boundary reader, asset proximity query and registration insert. It accepts no arbitrary identifiers or user-provided SQL. `BoundaryCoverageQuery.ReadActive` returns the shared `BoundaryCoverage` contract, retaining the caller's Npgsql connection/transaction and the existing `FOR SHARE` lock. It does not open another transaction or decide whether an uncovered point is acceptable.

`Features/Assets/AssetQueries` applies the current Saudi-boundary rejection policy and owns the same-category/undeleted/self-exclusion proximity filters and exact approved distance threshold. Warning/confirmation binding and `AssetRules.Condition` also remain in the asset feature. A future authorized feature can consume the common coverage query and point expressions while applying its own business policy; it must validate external points with the shared validation helper, not call the asset endpoint or inherit asset-specific thresholds accidentally.

Common backend code is services, contracts and technical primitives rather than UI components. Add an interface when there is a real substitution boundary, not an unused wrapper around every helper. The common geospatial code still targets the application's existing PostGIS/reference-boundary schema; it is not a provider-neutral GIS engine. No empty future-service folders, new package, migration, API route or production operation is introduced by this extraction. `Shared/Errors/ApiFault.cs` retains its existing `GeoAssets.Shared` namespace and serialized error behavior.


Task bindings: R01-01–10 and 12, T-09-02-01, T-01-01-01, T-03-01-01, T-02-01-01, T-05-01-01 and T-06-01-01 and applicable companion checks. This is source implementation, not a claim of build or acceptance PASS. No .NET SDK was available in the authoring environment; database/API/browser/security/load evidence must be run on a real compatible environment.

## Build and bootstrap

Use .NET SDK 10, EF Core 10/Npgsql provider 10 and PostgreSQL 18 with PostGIS and pg_trgm. `GeoAssetsDbContext` is the single EF database/migration boundary. The initial SQL-authored schema is embedded in the versioned EF migration; `--migrate` calls `Database.MigrateAsync`, which supplies its transaction and migration history. Application geometry/lock commands use parameterized Npgsql SQL against that same database. No EF migration is claimed executed in the authoring environment. Set `ConnectionStrings__GeoAssets` through the local process environment/secret store. Do not put actual credentials in version control. Commands below operate only on that configured dedicated development database.

1. `dotnet build backend/GeoAssets.Api/GeoAssets.Api.csproj`
2. `dotnet run --project backend/GeoAssets.Api -- --migrate`
3. Set `GeoAssets__BoundaryPath` to the existing `docs/engineering/evidence/boundary-source/geoBoundaries-SAU-ADM0.geojson` full reference and run `dotnet run --project backend/GeoAssets.Api -- --import-boundary`. The importer verifies the approved SHA256, requires valid nonempty geometry via DB constraints and will not silently replace a different active boundary. Preserve its ODbL licence/provenance.
4. Set `GEOASSETS_ADMIN_USERNAME`, `GEOASSETS_ADMIN_FULL_NAME`, `GEOASSETS_ADMIN_PASSWORD` (15–128 Unicode scalars) through the environment; run `dotnet run --project backend/GeoAssets.Api -- --provision-admin`. There are no default accounts. Existing usernames are never silently overwritten.
5. Optional isolated QA user provisioning uses `--provision-user` with `GEOASSETS_USER_USERNAME`, `GEOASSETS_USER_FULL_NAME`, `GEOASSETS_USER_PASSWORD`, `GEOASSETS_USER_ROLE=viewer|administrator`. Reset/drop disposable test databases outside the running app; never point tests to live data. Disabled-account fixtures require explicit SQL on the isolated test DB, not a public API in this pilot.
6. Serve the API behind the repository HTTPS reverse proxy. API listens on internal HTTP 8080; no insecure-cookie fallback exists. Health routes: `/health/live` and `/health/ready`. Do not expose internal HTTP publicly. Persist and restrict `GeoAssets__KeyDirectory` for cookie/confirmation protection keys; loss of keys invalidates sessions and outstanding confirmation tokens.

Docker build context is `backend/`; final assembly is `/app/GeoAssets.Api.dll`. Initialization is explicit, never automatic on server startup: `--migrate`, `--import-boundary`, `--provision-admin`, `--provision-user` are one-shot commands. In a container the same flags follow the entrypoint; mount the boundary read-only, pass secrets through environment, and use a writable restricted persistent keys volume. For internal-HTTP behind the dedicated HTTPS proxy, set `GeoAssets__KnownProxyIp` to that explicitly assigned proxy IP. Only one forwarded hop from that known proxy is accepted, allowing secure antiforgery on the original HTTPS request; arbitrary clients' forwarded headers are not trusted. Without a trusted proxy, use actual API HTTPS, not an insecure-cookie fallback.

## Implemented candidate surface

`GET /api/v1/auth/csrf`; login/session/logout; bilingual category list/get/create/versioned update; no-photo asset creation and immutable ID/time; nearby preview/save-time recheck with protected confirmation; complete coherent name/number query; asset details; operation lookup for safe retries. All JSON bodies reject unknown properties; writes and protected query reads validate CSRF and live sessions. Cookies are secure/HttpOnly/SameSite Strict, account/session rows revalidated on every protected request, and mutations hold actor locks through commit. Login has IP/account limits. String bounds count scalars; Arabic search normalization is separate from ordinal category uniqueness.

ASP.NET Core `AddIdentityCore<IdentityAccount>` uses a custom `IUserStore`/`IUserPasswordStore` against `app_user`; controlled provisioning calls real `UserManager.CreateAsync` under the admin-guard transaction, and login calls `UserManager.CheckPasswordAsync` within the locked user transaction. Managed hash upgrades update version/security-version atomically. The internal mutable Identity model is never the public User DTO, so normalized names/hashes/security versions are not serialized. The scalar password validator enforces 15–128 without trimming or unapproved composition/first-login/reset flows. Store setters mutate their actual model; persisted updates reject username/account-role changes, permit the managed password rehash path and retain optimistic concurrency. No email/SMS/default token-provider or permanent-user-delete flow is enabled. Live ticket validation remains the custom DB store specified by the security design. Absent-user password timing uses one precomputed managed dummy hash, not a new hash per request.

Full-product photos, user-management UI, asset editing/deletion, category deletion, dashboard and combined filters remain deferred from this candidate pilot. Their specification is preserved and they are not marked PASS. The first full save warning token is bound to actor, exact normalized business payload, category/location and current candidates; preview tokens alone do not authorize an arbitrary save. Failed/expired confirmation requires another explicit warning. Mutation outcome records do not retain passwords/notes/photo payloads. No operations call paid services or mutate production automatically.

## Verification still required

Package-free domain fixture harness: `dotnet run --project backend/GeoAssets.DomainChecks`. Its expected values are independent examples for Arabic/English normalization, literal wildcard escaping, scalar bounds/malformed Unicode and geometry input validation. This harness was authored after the source in an environment without SDK; no executed red/green cycle is claimed. It cannot verify Saudi boundary or metre distance semantics.

Compile/restore, real PostgreSQL18/PostGIS bootstrap and races, secure-cookie/CSRF browser flows, loss-after-commit/replay, boundary inside/on/outside and independent 9.9/10/10.1m cases, all required supported-device and human security/UAT reviews, payload and performance measurements at 10k/50k. API source presence and schema inspection do not establish any of these results.
