# GeoAssets R0.1 frontend

Actual React/TypeScript/Vite/Leaflet application source, separate from the historical static design prototype. Connects only to the same-origin `/api/v1` API. No seeded demo login, mocked production API, local credential storage or simulated geometry is included.

React Router supplies real `/login`, `/assets` and `/categories` routes, protected-session redirection and browser navigation. TanStack Query owns session/category/complete-search responses, request loading/error state and user-scoped caches; categories and search results are derived directly from query data rather than copied into local state. Mutation calls use TanStack Mutation with automatic retries disabled; explicit uncertain-save retry retains its immutable original operation. Search fetches the prospective query into its own cache entry and changes the selected query only after the complete echoed response validates. The previous successful map/list remains selected during pending or failed searches, with an explicit bilingual previous-results label. Generation invalidation, cancellation signals and user-scoped query keys prevent late/logged-out responses from changing selection. A 30-second observer freshness window prevents a second automatic fetch immediately after switching to the just-fetched entry; manual refresh explicitly fetches with zero stale time. Protected caches are removed on logout/401. API/deep-link fallback still belongs to the backend/host. Real React/browser race behaviour remains NOT RUN until dependencies and the app runtime are available.

Pinned routing/query baseline uses `react-router-dom` 6.30.6 and `@tanstack/react-query` 5.90.20; source references consulted: https://reactrouter.com/6.30.3/start/overview, https://github.com/TanStack/query/blob/main/packages/react-query/CHANGELOG.md and https://tanstack.com/query/latest/docs/framework/react/guides/disabling-queries. Actual dependency installation and full security audit remain pending.

## Source architecture (22 December 2026)

The application now uses feature modules, with explicit entrypoints at `features/*/index.ts`:

| Directory | Responsibility |
|---|---|
| `src/app/` | Provider/router composition, layout and cross-feature session/write coordination |
| `src/features/auth/` | Sign-in presentation and session query |
| `src/features/assets/` | Map/list pages, statistics, registration, detail views, query hooks/keys and result validation |
| `src/features/categories/` | Category list/editor, draft type and query hook |
| `src/shared/map/` | Generic point-layer MapView, controls, basemaps, plain-text popup selection and instance-local Leaflet lifecycle |
| `src/shared/ui/` | Reusable Button, TextInput, DataTable, Modal, Loading and EmptyState, consumed by existing screens |
| `src/shared/hooks/` | Reusable modal focus containment/return lifecycle |
| `src/shared/{api,i18n,lib,styles,types}/` | API transport/CSRF memory, wire contracts, language helpers, styles and generic asynchronous-result gate |

Dependency direction is `app -> features -> shared`. Features do not import the application or other feature internals. Application composition imports feature public entrypoints. Leaflet stays inside `shared/map`; the assets module supplies a small asset adapter. The operation transport is shared, while business forms belong to their feature.

`App.tsx` deliberately retains the coordinated session teardown, save uncertainty/replay and prospective-search admission lifecycle. Modal presentation/focus is shared; the app owns whether a business operation permits closing. This preserves shared ordering and transaction-related UI behavior during extraction; feature query hooks and rendered sections are separate files. Add future capabilities under a new feature and expose only its intended public API. Do not implement deferred modules until their scope is authorized.

Use `MapView` from `shared/map` with point `layers`, optional localized `labels`, `direction`, initial view, provider basemaps/attribution, legend, selected `focus` and `onFeatureClick`/`onMapClick`. Feature IDs must be unique across visible layers in one map. Coordinates are WGS84 `[longitude, latitude]`. Point layers are the current supported geometry; line/polygon support is a later explicit extension. Each instance owns its Leaflet map, markers, controls, event handlers and cleanup. Popup labels are plain text. The component fetches no business API and contains no category/status/permission rules. Memoize derived layer definitions when their data is unchanged.

`features/assets/components/AssetMap.tsx` converts asset IDs/coordinates/names/conditions to generic features and supplies Arabic/English labels, legend classes and the existing initial Makkah view. The same `MapView` is exercised with unrelated site and inspection datasets in `tests/fixtures/map.html`. This fixture is not imported by the production entrypoint or emitted in the normal Vite build. The dedicated component-only HTTP server has no API proxy/application routes; normal authenticated app HTTPS configuration is unchanged. See `../tests/browser/README.md` for the isolated checks.

Shared UI components preserve native element attributes/refs where relevant. Button defaults to `type="button"`; form submissions explicitly use `type="submit"`. DataTable renders caller-supplied columns/rows without adding pagination/filter business rules. Loading/EmptyState take translated content from the caller. Modal supplies unique label IDs, focus containment/return and honors `closeDisabled` for close/Escape.

The shared wire contracts currently describe the single backend API. When contract size warrants separation, split them by owning capability or generate them from the approved API contract; do not duplicate types across forms.

## Prerequisites and commands

Node 24 LTS and npm follow the approved build baseline. A lockfile is now included; install pinned dependencies with `npm ci`, then run `npm run build` for TypeScript plus a production Vite build. Serve `frontend/dist` from the same HTTPS origin as the real backend. `npm run preview` previews static files only and does not supply the backend. Recovery verified the build using Node 24.24.0; earlier Node20 observations remain historical.

For development, use an existing trusted development certificate and key, set `GEOASSETS_DEV_CERT` and `GEOASSETS_DEV_KEY` to their local paths, and optionally `GEOASSETS_DEV_CA` for the backend's local CA. The launcher does not install or trust certificates or disable certificate validation. `VITE_API_PROXY_TARGET` defaults to `https://localhost:7043`; set it to the actual HTTPS backend endpoint. Run `npm run dev`, open `https://localhost:5173`, and use an account provisioned by the backend operator. `localhost` must appear in the certificate. The `/api` proxy preserves same-origin cookies; do not switch secure session cookies to insecure cookies for development.

`npm test` runs dependency-free Node client-logic tests. Tests exercise complete-result validation, colocated selection grouping, late-query invalidation, exact safe-retry request preservation, CSRF/cookie headers and stale category ETags. These are client unit/transport checks, **not** real authentication/PostGIS/browser/UAT acceptance. `npm run typecheck` requires installed dependencies.

## Implemented source coverage

- Sign-in/out with credentials only sent to the API; CSRF token lives in memory and refreshes after login. Direct server access remains authoritative.
- Role-dependent controls; categories create/edit with strong ETags; read-only viewer browsing.
- No-photo registration, map click/coordinate/GPS point choice, authoritative server proximity recheck and explicit continuation using its payload-bound confirmation token; point-only preview tokens do not authorize a save.
- Stable operation key and frozen request bytes through uncertain save outcomes; check `/operations/{key}` or retry that exact operation without editing pending input.
- Single full-result search by name/number using fresh `X-Query-ID`; validate echoed ID/count/unique assets, atomically replace the map/list result, reject stale responses.
- Real OSM tiles and attribution, colocated marker popup buttons for every asset, status legend, map-failure disclosure with list/details retained.
- Arabic/English preference only in local storage; RTL/LTR, Gregorian Riyadh date formatting, labelled forms, focus return/trap, mobile layout.

Unicode text length limits remain authoritative on the server. Free-Unicode name/category/note/password/search fields deliberately do not use HTML `maxLength`, whose UTF-16 code-unit counting would reject some valid Unicode-scalar-length inputs. Username's ASCII limit remains client-bounded. Server validation errors retain entered form values for correction; live validation-boundary acceptance remains NOT RUN.

Existing parent references include T-01-01-01/02, T-03-01-01/02, T-02-01-01/02, T-04-01-01/02, T-05-01/02, T-06-01, F-08/F-09 applicable pilot slices. Source implementation does not complete these parents or shared AC. Complete account administration, asset edit/delete, photo workflows, combined filters and global dashboard are outside this pilot source and remain deferred per the approved release boundary.

Map configuration: `VITE_TILE_URL` / `VITE_TILE_ATTRIBUTION` configure Streets (OSM). `VITE_CLEAN_TILE_URL` / `VITE_CLEAN_TILE_ATTRIBUTION` configure the owner-requested clean no-label default, currently Stadia's Stamen Toner Background with Stadia/Stamen/OpenMapTiles/OSM credits and muted grayscale styling. Provider authentication/domain setup and live clean tiles remain unverified for deployment; do not assume unrestricted production access. No offline/bulk download or public-provider load test is implemented. Browser tests supply local diagnostic tiles and block other external requests.

Recovery restores the prototype sidebar, split sign-in page, separate `/assets/list` table and inline selected-asset preview backed by the real detail endpoint. The map dashboard retains the owner's requested controls and current-result counts. Browser visual parity and owner approval remain pending.

The user-requested floating icon toolbar overlays the map and includes zoom in/out, full extent of the current results, return to the selected asset, a Streets/Satellite selector, condition/selection legend, fullscreen when supported, metric scale, map center, zoom level and asset count. Satellite uses Esri World Imagery's public raster endpoint, with the service's current source attribution (Esri, Vantor, Earthstar Geographics and the GIS User Community). Only the chosen basemap is loaded; switching retains the viewport, markers and selection. Fullscreen resizes Leaflet without changing its geographic center. The toolbar floats inside the map at all sizes, without a reserved side column, and leaves attribution and scale controls clear. Above the main map, four summary cards show total, good, maintenance and out-of-service counts for the currently selected complete search result. Initial unavailable results show a placeholder rather than a misleading zero; retained results keep their corresponding counts while a search is pending or fails. Buttons use SVG icons with accessible names and hover tooltips; basemap choices, legend and map information appear in dismissible popovers. Escape closes a popover and returns focus to its trigger. Result-row clicks focus and highlight a marker at zoom 17; separate Details buttons preserve the existing detail dialog and prevent it covering the map during row selection. Repeated row clicks can return to an asset after manual panning, while successful search changes and logout clear the selection. Live provider metadata and one ordinary Makkah imagery tile were checked; provider availability remains external. References: https://leafletjs.com/reference-1.9.4.html and https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer?f=pjson.

## Current verification limits

The recovery Node24 TypeScript/Vite build and all seven client utility checks passed. Four test-client checks and three readiness-reporter checks also passed; they are not browser acceptance. The isolated real API suite passed 22 cases with a mandatory exact-10m case skipped (NOT_READY). Browser execution remains blocked by certificate trust; discovery alone is NOT_RUN. [Current evidence](../docs/quality/evidence/REC-20261221/results.json) records exact scope and incomplete criteria. Earlier offline-install/tsc failures were prerequisites failures subsequently resolved, not hidden successful runs. The prior invalid-geographic-result red/green regression covers client admission only. Physical-device, real-provider, performance and complete acceptance remain unverified.

Vite is pinned to 6.4.6 following the coordinator's review of the official security fix: https://github.com/vitejs/vite/security/advisories/GHSA-p9ff-h696-f583 and https://github.com/vitejs/vite/releases/tag/v6.4.6. Pinning is not a complete dependency audit. Design primitives are reused by importing the existing `docs/product-design/design-system/tokens.css`; do not deploy that review directory itself as an application.
