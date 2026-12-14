# GeoAssets — Geographic reference, storage and query decisions v0.3

**Selected engineering proposals for G3 review; no application implementation.** Completes ED-03/04 and the query-result review in [SRC-08](../sources/Client-G3-Readiness-Direction.md). The approved Saudi scope, no extra boundary tolerance and performance targets remain unchanged.

## Saudi reference boundary — ED-03

| Candidate | Coverage/accuracy and access | Decision |
|---|---|---|
| GEOSA official data/platform | Appropriate authoritative route; public catalogue reviewed, but no specific downloadable licensed national polygon/version obtained from it. Official status alone does not prove dataset accuracy | Future replacement if an appropriate dataset is obtained; no assumption that the client owes us a file |
| geoBoundaries gbOpen SAU ADM0, full geometry | Actual metadata identifies OSM/Wambacher, represented year2017, source update2023, build2026. Pinned full MultiPolygon has62parts/78,508coordinates. Metre accuracy not supplied | Selected reference proposal for the runnable release, subject to G3 acceptance of disclosed suitability limits |
| Natural Earth | Public-domain cartographic data at1:10m/50m/110m scales; generalized for world maps | Suitable overview, not selected for precise point admission near coast/border |
| GADM | Academic/noncommercial permission by default; commercial/redistribution needs prior permission | Not selected for an intended reusable Product without that permission |

Sources checked14/12/2026: [GEOSA catalogue](https://geosa.gov.sa/en/Pages/Open_data.aspx), [exact gbOpen metadata](https://www.geoboundaries.org/api/current/gbOpen/SAU/ADM0/), [Natural Earth terms/scales](https://www.naturalearthdata.com/about/terms-of-use/), [GADM licence](https://gadm.org/license.html). These are source comparisons, not a cadastral accuracy certification.

The pinned source and metadata are in [boundary-source](evidence/boundary-source/). The immutable snapshot identifier is `1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc`; boundary ID `SAU-ADM0-44563762`; SHA256 `ffb1fd510dde8866edfe0a15540c5a07be4acceda9171a792de4a86a605a3703`,3,047,680bytes. Use the full polygon, not the simplified preview, a bounding box or basemap country outline.

[Actual GEOS inspection](evidence/boundary-source/inspection.json) found valid geometry and passed5limited checks: Riyadh/Jeddah interior, a published Farasan field-study location, Dubai exterior and inclusion of an exact source vertex. [Farasan coordinate source](https://pmc.ncbi.nlm.nih.gov/articles/PMC7442752/).62parts and one island fixture establish some island coverage, **not completeness of all Saudi islands or border/coast accuracy**. Year2026 is the build date, not fresh field surveying. No invented metre accuracy, official endorsement or complete geopolitical coverage. No automatic geometry repair/simplification/buffer. Actual application tests must import/check the same checksum in PostGIS, exercise independent inland/coastal/island/on/outside fixtures and compare ST_Covers semantics; those remain NOT RUN.

This resolves the proposed source selection, without pretending owner approval. If G3 finds the disclosed reference unsuitable, replace the reference under ED-03 and rerun its acceptance fixtures; do not expand the polygon with tolerance or silently change Saudi scope. Version metadata/checksum/active switch are retained; updating the source cannot move existing assets automatically.

## Licensing and attribution

This specific gbOpen file is **ODbL1.0**, as its own metadata says; the label gbOpen is not permission to relabel it CC-BY. Preserve the unmodified source, provenance and [licence notice](evidence/boundary-source/NOTICE.md). A schema/import conversion must retain provenance and any required derivative-database notices. Keep independently collected asset records distinct from the boundary reference; do not assert that every possible future combined/distributed database is automatically exempt from ODbL obligations. Distribution/derivation follows the [actual licence](https://opendatacommons.org/licenses/odbl/1-0/) and [OSM copyright guidance](https://www.openstreetmap.org/copyright); no legal certification claimed.

## Basemap service — selected current proposal

Choose OSM Standard Raster `https://tile.openstreetmap.org/{z}/{x}/{y}.png` for ordinary interactive use in this runnable delivery. Leaflet is the renderer, PostGIS the asset spatial engine; neither provides the basemap service. No account, paid subscription, geocoder or downloaded tile archive is introduced.

Implement visible linked `© OpenStreetMap contributors` attribution, browser default User-Agent and valid Referer; `strict-origin-when-cross-origin` sends the app origin without private paths/query strings. Honor tile HTTP caching; do not use no-cache/no-store globally for tiles. Protected asset/API responses keep their own cache policy. Make tile URL/attribution/CSP configuration changeable. Send only ordinary viewport tile requests; no asset names/photos/notes/credentials. Review provider/IP/viewport exposure as part of deployment suitability. [OSMF tile policy](https://operations.osmfoundation.org/policies/tiles/).

The service is best-effort without SLA and can block abusive use. No bulk/prefetch/offline or headless pan/load testing against OSM. Repeatable load tests use a local deterministic licensed tile fixture, labelled as such; a small set of normal interactive real-provider observations separately includes third-party time. Synthetic tiles cannot establish real-map visual/availability acceptance. An outage keeps list/details usable; it is not a successful3-second map page. Free OSM service does not guarantee GeoAssets performance. If sustained product use or a contractual SLA requires another provider, select/approve terms and budget separately; configuration change does not require redesigning asset storage.

## Photo storage — ED-04

| Dimension | Database bytea (selected now) | Protected filesystem | Private object storage |
|---|---|---|---|
| Atomicity | Asset/one photo/outcome in one PostgreSQL transaction | File write/rename cannot share DB commit; stage immutable file, DB link, reconcile orphan | Upload and DB commit separate; staged object/version link and cleanup required |
| Backup/restore | One consistent dataset and simple runnable restore instructions; bytes enlarge backup/WAL/restore | DB and files need coordinated versioned backup/restore; copying only DB loses photos | DB references plus bucket versions/retention/IAM must restore consistently; remote durability is not a verified backup |
| Growth | Large bytea/out-of-row payload still DB I/O/storage; exclude from queries | Reduces DB payload but disk/permissions/multi-host replication become operator work | Scales blob delivery independently; egress, region, credentials/lifecycle and service availability matter |
| Security | Protected API streams bytes after live authorization, no public path | Outside webroot, opaque keys, path traversal protection and API authorization | Private bucket, opaque keys, least-privilege service identity; API proxy preserves live permission checks |
| Delivery complexity/cost | One current service/provider; no subscription; DB operation still has cost | No paid service inherently, but operational consistency burden for current small deployment | Self-hosted or managed possibilities; no paid account or additional provider implementation now |

**Capacity arithmetic, not usage measurements:**10,000×5,000,000bytes=50GB decimal raw photo payload;50,000=250GB.20%photos averaging1MB gives2GB/10GB. Three full retained copies of maximum payload alone represent150GB/750GB before compression/WAL/index/metadata and any incremental strategy. These examples are not actual backup size, retention decisions or restore-duration predictions. Actual ratio/mean/WAL/throughput must be measured; provisioned storage is not approved or purchased.

Retain DB storage now because one optional photo per asset, a runnable single-DB delivery and atomic failure handling outweigh introducing a blob subsystem without measured need. Review on observed DB/storage budget, backup window or restore objectives, rather than arbitrary asset-count cutoff. Object storage is a credible future alternative; Oracle BLOB would still require provider-specific migration if changing DB.

Use an internal `IAssetPhotoStore` boundary (design only), with one DB implementation participating in the current transaction. Return opaque photo identity/metadata to use cases; public API never exposes provider keys/paths. SkiaSharp is the proposed JPEG/PNG validation codec with MIT wrapper licensing and native third-party notices checked/pinned at implementation; no subscription. [Licence](https://github.com/mono/SkiaSharp/blob/main/LICENSE.md). Resource limits produce explicit upload failure/retry choices, not a new business pixel-size rule. See [Data Model photo/cutover contract](Data-Model.md#8-photo-storage-boundary--ed-04--v03). Do not claim abstraction makes a future file/object transaction atomic.

## Query results — one response, no persistent snapshot

The old persisted snapshot added owner/TTL/cleanup/chunk endpoints and DB tuple copies proportional to concurrent query activity, not only assets. Ten retained10k-result searches would copy roughly100kresult tuples plus row/index overhead;50kresults×25queries=1.25million tuples. These are illustrative counts, not observed database bytes or workload. That additional state is unnecessary for the approved list/map consistency requirement.

Select one full minimal AssetSearchResult from a single consistent SQL SELECT; count derives from its items. No photo/notes joins, server snapshots, expiry table or cursor endpoints. Client list pages and map use the same array; latest queryId and atomic replacement prevent filter mixing. A failed full response preserves the previous labelled-old view; details fetch live state. This saves persistence complexity while shifting full-result bandwidth/parse/render work to browser/server memory. It does not promise constant performance at arbitrary scale.

[Measured fixture byte counts](evidence/query-payload-analysis.json) cover10k/50k and short bilingual/maximum UTF8 names. They measure serialization size only; repeated names gzip unusually well. They cannot prove network/SQL/browser memory,≤2s search or acceptable phone performance. Actual full-query and Canvas/list usability tests at both sizes remain required. If measured limits fail, profile/optimize projection/indexes/compression/rendering and retest; larger future requirements can justify a revised consistent-query protocol after review, never a silent cap or mixed pages.
