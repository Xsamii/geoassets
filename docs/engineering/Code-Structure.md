# Application code structure

22 December 2026. The owner requested actual restructuring for future growth. This is a maintainability refinement of the approved React/TypeScript/Vite and ASP.NET Core/PostgreSQL/PostGIS stack. Existing business decisions, R0.1 scope, contracts and acceptance gates remain authoritative.

## Selected approach

Feature-based frontend and a feature-organized modular monolith backend. A feature owns its UI/handlers, contracts and use-case logic. App/hosting composes the features; shared code holds genuinely reusable technical concerns. The API remains one deployable process with one database/migration boundary. Folder boundaries alone are not separately deployable or compile-time-isolated modules.

| Alternative | Future benefit | Cost / when to choose |
| --- | --- | --- |
| Flat files (previous structure) | Lowest setup effort for a small pilot | Large orchestrators and mixed ownership make later changes harder to isolate |
| Global technical layers (`components/services/repositories`) | Familiar to teams; easy to locate a technical class | One business change crosses many unrelated folders; broad shared layers accumulate dependencies |
| Feature-based modular monolith (selected) | Related changes stay together, clear ownership, targeted tests, simple deployment and local transactions | Boundaries require review/guards; feature-internal services should split as complexity grows |
| Separate Clean Architecture projects | Compiler-enforced dependency direction and domain isolation | Additional interfaces/mappings/projects; useful when domain rules or independent teams justify the overhead |
| Microservices / microfrontends | Independent deployments and scaling for truly independent domains/teams | Distributed data consistency, network failures, observability and release coordination; require measured operational need and a separate decision |

The selection is an engineering judgement for this application, not a promise that folders deliver performance or independent deployment. Microsoft documents both single-unit deployment and layered dependency tradeoffs; Minimal API handlers can live outside Program.cs. React recommends decomposing UI by responsibility and extracting reusable stateful logic into custom hooks.

Sources checked 22 December 2026:

- https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/common-web-application-architectures
- https://learn.microsoft.com/en-us/aspnet/core/fundamentals/minimal-apis?view=aspnetcore-10.0
- https://react.dev/learn/thinking-in-react
- https://react.dev/learn/reusing-logic-with-custom-hooks

## Extension rules

1. App composition imports features and shared code. Shared code must not import app or features; feature internals must not import app composition.
2. Keep business types in their owning feature. Put only truly cross-feature primitives in shared. Reuse another feature through an explicit exported contract, not by reaching into private components/state.
3. Use React Query for server state. Local form/view state stays with its owner. Preserve one authoritative session and coherent search snapshot; extracting hooks does not create a shared state store automatically.
4. Backend hosting registers services and composes the pipeline/endpoints. Feature handlers own their use cases; database/Identity/initialization concerns have explicit infrastructure locations. Keep security and transaction boundaries intact during extraction.
5. A growing feature can add its own handlers/services/data access. Introduce an interface at an actual substitution boundary (external storage, notification transport, independent module contract), rather than wrapping every helper or database call.
6. New modules such as maintenance or inventory remain future proposals outside the current approved implementation. Add them only when authorized; create the feature, register its routes/services, supply explicit API contracts and tests. Do not create speculative empty production modules now.
7. Keep database changes versioned through the existing EF migration boundary. Moving source files must not create another database, duplicate migration IDs or automatic startup migrations.
8. Prefer explicit imports; avoid a giant shared barrel exporting the entire application. Expand static boundary guards alongside approved module additions. These guards detect known import/dependency violations, not every possible semantic coupling.

## Later growth decisions

| Trigger | Next refinement | Expected benefit |
| --- | --- | --- |
| Feature accumulates multiple complex workflows | Separate feature use-case handlers/services and focused tests | Smaller changes and clearer transaction ownership |
| Unrelated teams need enforced ownership | Separate module assemblies with explicit interfaces | Compiler-enforced dependency boundaries |
| Startup bundle size becomes a measured problem | Route-level lazy loading, preserving protected-session/query ownership | Lower initial download; measure before/after |
| Long-running authorized imports/reports | Durable job boundary with explicit retry/idempotency and progress | Request responsiveness without losing outcome tracking |
| Measured independent deployment/scaling need | Evaluate extracting one bounded module | Targeted operational independence, with explicit distributed-consistency design |

Current acceptance limitations stay in the quality/evidence registers. Build/unit/structure checks do not establish full browser, geographic-boundary, load, UAT or release acceptance.

## Implemented layout

| Frontend path under `frontend/src/` | Ownership |
| --- | --- |
| `main.tsx` | Mount providers/router and global styles |
| `app/providers/`, `app/router/`, `app/layout/` | Composition, navigation and shell |
| `app/App.tsx` | Cross-feature session clearing, mutation uncertainty/replay, search snapshot coordination and modal lifecycle |
| `features/auth/{components,hooks}/` | Sign-in and authoritative session query |
| `features/assets/{components,hooks,model}/` | Asset map adapter/list, details, registration, statistics, query keys/hooks and result validation |
| `features/categories/{components,hooks,model}/` | Category list/form, query and draft type |
| `features/*/index.ts` | Public feature entrypoints consumed by app |
| `shared/{api,i18n,lib,styles,types}/` | Transport, language, generic async gate, styles and current wire contracts |
| `shared/map/` | Generic point-layer map, controls, labels/types, provider definitions, grouping and local map styles |
| `shared/ui/` | Native Button/TextInput, generic DataTable, Modal, Loading and EmptyState |
| `shared/hooks/` | Modal focus containment/return |

Shared wire contracts still describe the single API. They are deliberately not duplicated per component; split or generate feature contracts when justified by contract growth. App still coordinates cross-feature lifecycles; this refactor is not a claim that all orchestration has disappeared.

| Backend path under `backend/GeoAssets.Api/` | Ownership |
| --- | --- |
| `Program.cs` | Composition root |
| `Hosting/` | Service registration, ordered middleware composition, health |
| `Features/Auth/` | Endpoints, live-session/CSRF pipeline, Identity store/contracts and actor access |
| `Features/Assets/` | Asset/search/proximity endpoints, spatial queries and contracts |
| `Features/Categories/` | Category endpoints and contracts |
| `Features/Operations/` | Durable operation lookup |
| `Infrastructure/Persistence/` | Npgsql adapter, atomic mutation execution, EF context and migrations |
| `Infrastructure/Bootstrap/` | Explicit migration/import/provisioning commands |
| `Infrastructure/Geospatial/` | Shared PostGIS WGS84 expressions and active reference coverage query; caller owns connection/transaction |
| `Shared/` | Feature-independent validation, point contract, errors and serialization |

The persistence adapter currently maps feature records and the mutation runner uses the auth contract. Bootstrap references Identity. These are explicit, pragmatic dependencies in one assembly, not strict Clean Architecture. Shared has no feature/infrastructure/hosting references; feature handlers reference Auth's public actor access/contract, never Hosting. Only Shared is globally imported. The initial migration ID, migration namespace and SQL resource identity are retained.

## Checks

Run `node --test tests/architecture.test.mjs` from the repository root. The checks enforce shared dependency direction, feature-to-app restrictions, app use of frontend feature entrypoints, reviewed backend cross-feature imports, and the existing endpoint declaration set/composition wiring. They inspect current source patterns; they do not replace a TypeScript/C# compiler, detect every computed/aliased dependency or execute an endpoint.

Run normal frontend build/client tests, backend build/domain checks and the configured isolated API/browser suites as applicable. See [refactor evidence](../quality/evidence/STRUCTURE-20261222/results.json) for the actual run and its limits. Earlier candidate ZIPs are historical snapshots; these source changes do not update those archives automatically.

## Common components follow-up

The owner subsequently authorized the proposed reusable component structure. `shared/map` imports no asset API models, category rules or status translations. Asset labels/colors/legend belong to the feature adapter; the map accepts generic visible point layers, labels, basemap definitions and callbacks. Generic controls, selected-feature navigation, colocated feature selection, tile failure/retry, fullscreen and instance cleanup are owned by the map. Popup feature labels are text, not HTML; provider attribution HTML is a trusted developer configuration. Each map can use a different dataset, center, language and provider list. The current generic geometry contract is point-only; the organization permits future geometry renderers without duplicating the engine.

Shared UI is consumed by existing login/category/asset screens. Table cells and domain actions remain caller-owned. Modal focus behavior is technical; busy/uncertain-save closure policy remains app-owned. Backend `Shared/Errors` holds ApiFault and `Shared/Contracts` holds GeoPoint/BoundaryCoverage. `Infrastructure/Geospatial` returns coverage without deciding Saudi asset rejection; `Features/Assets` retains boundary failures, exact proximity policy, warning confirmation and `AssetRules.Condition`. No unused placeholder services/folders or new packages were introduced.

Actual common extraction evidence is [COMMON-20261222](../quality/evidence/COMMON-20261222/results.json). Component browser checks use an isolated non-authenticated HTTP fixture with local diagnostic tiles; they do not satisfy full authenticated app, live provider, physical-device, UAT or performance acceptance.
