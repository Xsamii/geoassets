# GeoAssets — Task-level technical specifications v0.3

**Proposed G3 baseline; Implementation BLOCKED by #100.** This is a human-readable view of [Task-Specifications.json](Task-Specifications.json), not40 new work items. [Reusable authoring method](../process/TASK-TECHNICAL-SPEC.md). Existing task/Story/Feature IDs and all57 approved AC are preserved. Shared data/API/security policy references supply detail; each task below adds its own method and failure/test choices.

Oversized foundation/photo/quality tasks are split into reviewable technical slices within the same GitHub parent. A slice is not a completed business requirement or a new Story. Task completion never bypasses cross-feature integration. Shared TC/AC IDs span multiple tasks: a task verifies its explicitly listed subcases; the whole mandatory AC stays unmet until all required subcases across tasks pass. This avoids an artificial dependency cycle or premature whole-AC completion. Estimates separate AI elapsed authoring, human active review and machine checks; no column is measured effort. See [execution plan](Delivery-Plan.md).

## T-01-01-01

[Deliver local sign-in and access-denial behaviour](https://github.com/Xsamii/geoassets/issues/21) — US-01-01 / F-01. FR-01 FR-04 FR-07 FR-08; AC-01 AC-07 AC-09 AC-56.

**Method / components:** After G3 create the frontend/backend/test foundation, then Identity login/session/logout and the first integrated sign-in route. Slices: foundation, server access, React route/error handling. Components: Access/Identity, Live session store, React sign-in/route guards, HTTPS proxy/CI.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_auth_csrf`, `post__api_v1_auth_login`, `get__api_v1_auth_session`, `post__api_v1_auth_logout`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Match ASCII usernames without case sensitivity and passwords with case sensitivity. Use Secure/HttpOnly cookies, CSRF and live account checks. No signup, default seed credentials or browser token storage.

**Errors / transactions / concurrency:** Fail closed on DB outage; rotate ticket on login and revoke on logout. Clear protected client data on401. Keep API401/403/404 as JSON; deep-link refresh may return SPA shell only for known UI routes.

**Order:** T-09-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes. Slices: T-01-01-01.a foundation/data or setup; T-01-01-01.b service/security or checks; T-01-01-01.c UI/integration/evidence.

**Tests / Done:** Changed-case username succeeds; changed-case password fails; stopped user fails; direct viewer write denied; missing CSRF rejected; inspect actual cookies/storage, logout, route refresh and API404. Planned TC-01 TC-07 TC-09 TC-56. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 3–7h; human 0.75–1.5h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-01-01-02

[Verify credential matching and unauthenticated access](https://github.com/Xsamii/geoassets/issues/22) — US-01-01 / F-01. FR-01 FR-04 FR-07 FR-08; AC-01 AC-07 AC-09 AC-56.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Changed-case username succeeds; changed-case password fails; stopped user fails; direct viewer write denied; missing CSRF rejected; inspect actual cookies/storage, logout, route refresh and API404. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Access/Identity, Live session store, React sign-in/route guards, HTTPS proxy/CI.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_auth_csrf`, `post__api_v1_auth_login`, `get__api_v1_auth_session`, `post__api_v1_auth_logout`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Match ASCII usernames without case sensitivity and passwords with case sensitivity. Use Secure/HttpOnly cookies, CSRF and live account checks. No signup, default seed credentials or browser token storage.

**Errors / transactions / concurrency:** Fail closed on DB outage; rotate ticket on login and revoke on logout. Clear protected client data on401. Keep API401/403/404 as JSON; deep-link refresh may return SPA shell only for known UI routes.

**Order:** T-01-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes. Slices: T-01-01-02.a foundation/data or setup; T-01-01-02.b service/security or checks; T-01-01-02.c UI/integration/evidence.

**Tests / Done:** Changed-case username succeeds; changed-case password fails; stopped user fails; direct viewer write denied; missing CSRF rejected; inspect actual cookies/storage, logout, route refresh and API404. Planned TC-01 TC-07 TC-09 TC-56. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-01-02-01

[Deliver account lifecycle and reset workflow](https://github.com/Xsamii/geoassets/issues/24) — US-01-02 / F-01. FR-02 FR-03 FR-04; AC-03 AC-04 AC-06 AC-07 AC-56 AC-57.

**Method / components:** Implement allowlisted user create/update/reset DTOs, Identity hashing and React account forms. Preserve immutable username; let an administrator manage other users/passwords. Components: User administration, Identity hasher, React users/forms, Operation outcomes.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_users`, `post__api_v1_users`, `get__api_v1_users__userId_`, `put__api_v1_users__userId_`, `post__api_v1_users__userId__password`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Username3–30 allowed ASCII, unique including inactive users; trimmed Full Name1–100 scalars. No DELETE/email/self-service or forced first-login change; reset of self is denied.

**Errors / transactions / concurrency:** Unique index handles races as409. If-Match rejects stale update/reset as412. Reset increments security version and revokes target sessions atomically with outcome; password-related outcome digest uses keyed HMAC, never plaintext.

**Order:** T-01-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Username2/3/30/31 and forbidden characters; Full Name99/100/101; two case-equivalent concurrent creates yield one; reset old/new passwords and live sessions, including another administrator; inspect sanitized logs. Planned TC-03 TC-04 TC-06 TC-07 TC-56 TC-57. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 2–5h; human 0.5–1h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-01-02-02

[Verify uniqueness and lifecycle rules](https://github.com/Xsamii/geoassets/issues/25) — US-01-02 / F-01. FR-02 FR-03 FR-04; AC-03 AC-04 AC-06 AC-07 AC-56 AC-57.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Username2/3/30/31 and forbidden characters; Full Name99/100/101; two case-equivalent concurrent creates yield one; reset old/new passwords and live sessions, including another administrator; inspect sanitized logs. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, User administration, Identity hasher, React users/forms, Operation outcomes.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_users`, `post__api_v1_users`, `get__api_v1_users__userId_`, `put__api_v1_users__userId_`, `post__api_v1_users__userId__password`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Username3–30 allowed ASCII, unique including inactive users; trimmed Full Name1–100 scalars. No DELETE/email/self-service or forced first-login change; reset of self is denied.

**Errors / transactions / concurrency:** Unique index handles races as409. If-Match rejects stale update/reset as412. Reset increments security version and revokes target sessions atomically with outcome; password-related outcome digest uses keyed HMAC, never plaintext.

**Order:** T-01-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Username2/3/30/31 and forbidden characters; Full Name99/100/101; two case-equivalent concurrent creates yield one; reset old/new passwords and live sessions, including another administrator; inspect sanitized logs. Planned TC-03 TC-04 TC-06 TC-07 TC-56 TC-57. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-01-03-01

[Deliver administrator safeguards and next-request permissions](https://github.com/Xsamii/geoassets/issues/27) — US-01-03 / F-01. FR-05 FR-06 FR-07; AC-02 AC-05 AC-08 AC-09.

**Method / components:** Serialize role/active changes through ADMIN_GUARD, then lock actor/target in fixed UUID order. Reauthorize protected requests and writes against current DB state. Components: Access policies, Administrator safeguard service, Account/session locks.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_users__userId_`, `put__api_v1_users__userId_`, `post__api_v1_users__userId__password`, `get__api_v1_auth_session`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Always reject self role/active changes. Keep at least one active administrator. Apply role/disabled changes on the next protected request; UI hiding is not authorization.

**Errors / transactions / concurrency:** Guard/count/update share one transaction. Writes and revocations use the same actor locks, defining their commit order. Roll back with LAST_ADMIN_REQUIRED or SELF_ACCOUNT_CHANGE_FORBIDDEN; never repair a zero-admin state after commit.

**Order:** T-01-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Two connections/barriers attempt reciprocal administrator deactivation; self changes fail even with other admins; verify next-request demotion/disabled access and a write racing revocation. Planned TC-02 TC-05 TC-08 TC-09. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 2–5h; human 0.5–1.25h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-01-03-02

[Verify concurrent administrator changes and active sessions](https://github.com/Xsamii/geoassets/issues/28) — US-01-03 / F-01. FR-05 FR-06 FR-07; AC-02 AC-05 AC-08 AC-09.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Two connections/barriers attempt reciprocal administrator deactivation; self changes fail even with other admins; verify next-request demotion/disabled access and a write racing revocation. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Access policies, Administrator safeguard service, Account/session locks.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_users__userId_`, `put__api_v1_users__userId_`, `post__api_v1_users__userId__password`, `get__api_v1_auth_session`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Always reject self role/active changes. Keep at least one active administrator. Apply role/disabled changes on the next protected request; UI hiding is not authorization.

**Errors / transactions / concurrency:** Guard/count/update share one transaction. Writes and revocations use the same actor locks, defining their commit order. Roll back with LAST_ADMIN_REQUIRED or SELF_ACCOUNT_CHANGE_FORBIDDEN; never repair a zero-admin state after commit.

**Order:** T-01-03-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Two connections/barriers attempt reciprocal administrator deactivation; self changes fail even with other admins; verify next-request demotion/disabled access and a write racing revocation. Planned TC-02 TC-05 TC-08 TC-09. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-02-01-01

[Deliver asset registration and immutable identifiers](https://github.com/Xsamii/geoassets/issues/30) — US-02-01 / F-02. FR-09 FR-10 FR-18 FR-22; AC-10 AC-11 AC-12 AC-13 AC-14.

**Method / components:** Create an asset use case with server-generated sequence number/UTC registration time, category reference and optional photo. Compose geography checks and DB PhotoStore; invalidate views only after confirmed commit. Components: Asset create service, React asset form, ID/time generation, Geography/PhotoStore/outcome.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_assets`, `post__api_v1_nearby_preview`, `get__api_v1_operations__key_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Trim name1–100; notes≤1000. Require valid category, one of three conditions and WGS84 point. Photo/notes optional. Reject client writes to number/date/version. Administrator and CSRF required.

**Errors / transactions / concurrency:** Claim stable idempotency key, category key-share and boundary version; commit asset/photo/outcome atomically. Required proximity failure503 is not an empty result. Persist successful create keys for duplicate prevention. F06 completes proximity composition before the full asset Feature is Done.

**Order:** T-03-01-01, T-05-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Minimal valid create without photo/notes; duplicate names allowed; scalar boundaries; invalid category/status/point; parallel unique numbers; lost-response replay returns one asset with immutable number/date. Planned TC-10 TC-11 TC-12 TC-13 TC-14. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 3–7h; human 0.75–1.5h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-02-01-02

[Verify asset validation and identifier integrity](https://github.com/Xsamii/geoassets/issues/31) — US-02-01 / F-02. FR-09 FR-10 FR-18 FR-22; AC-10 AC-11 AC-12 AC-13 AC-14.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Minimal valid create without photo/notes; duplicate names allowed; scalar boundaries; invalid category/status/point; parallel unique numbers; lost-response replay returns one asset with immutable number/date. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Asset create service, React asset form, ID/time generation, Geography/PhotoStore/outcome.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_assets`, `post__api_v1_nearby_preview`, `get__api_v1_operations__key_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Trim name1–100; notes≤1000. Require valid category, one of three conditions and WGS84 point. Photo/notes optional. Reject client writes to number/date/version. Administrator and CSRF required.

**Errors / transactions / concurrency:** Claim stable idempotency key, category key-share and boundary version; commit asset/photo/outcome atomically. Required proximity failure503 is not an empty result. Persist successful create keys for duplicate prevention. F06 completes proximity composition before the full asset Feature is Done.

**Order:** T-02-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Minimal valid create without photo/notes; duplicate names allowed; scalar boundaries; invalid category/status/point; parallel unique numbers; lost-response replay returns one asset with immutable number/date. Planned TC-10 TC-11 TC-12 TC-13 TC-14. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-02-02-01

[Deliver asset editing and optional single-photo lifecycle](https://github.com/Xsamii/geoassets/issues/33) — US-02-02 / F-02. FR-11 FR-12 FR-15; AC-14 AC-15 AC-16 AC-17 AC-40 AC-43 AC-45.

**Method / components:** Use three reviewable slices under this task: metadata edit; codec/DB PhotoStore lifecycle; explicit React photo choices. PUT carries If-Match and keep/replace/remove; a local preview is not upload success. Components: Asset edit service, DB PhotoStore adapter, SkiaSharp validation, React AssetEditor.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`, `get__api_v1_assets__assetId__photo`, `get__api_v1_operations__key_`, `post__api_v1_nearby_preview`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#7-الصورة-والاتساق), [data](Data-Model.md#8-photo-storage-boundary--ed-04--v03).

**Validation / security:** One optional decoded JPEG/PNG up to5,000,000bytes inclusive; reject MIME/signature mismatch. Protected photo reads. Number/date immutable. A condition change creates no maintenance workflow.

**Errors / transactions / concurrency:** Lock/version-check asset and commit bytes/metadata/outcome together. Failed replacement preserves old bytes.412 retains in-memory edits and requires latest-state review; no merge. Decode/resource failure offers explicit keep/retry/remove; unknown transport outcome cannot be called success.

**Order:** T-01-01-01, T-03-01-01, T-02-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes. Slices: T-02-02-01.a foundation/data or setup; T-02-02-01.b service/security or checks; T-02-02-01.c UI/integration/evidence.

**Tests / Done:** Valid JPEG/PNG at4,999,999/5,000,000/5,000,001bytes; spoofed content; failed replacement retains old photo; explicit remove; competing edits412; nonspatial edit during tile outage; changed condition only affects asset/views. Planned TC-14 TC-15 TC-16 TC-17 TC-40 TC-43 TC-45. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 3–7h; human 0.75–1.5h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-02-02-02

[Verify edit, photo and condition exceptions](https://github.com/Xsamii/geoassets/issues/34) — US-02-02 / F-02. FR-11 FR-12 FR-15; AC-14 AC-15 AC-16 AC-17 AC-40 AC-43 AC-45.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Valid JPEG/PNG at4,999,999/5,000,000/5,000,001bytes; spoofed content; failed replacement retains old photo; explicit remove; competing edits412; nonspatial edit during tile outage; changed condition only affects asset/views. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Asset edit service, DB PhotoStore adapter, SkiaSharp validation, React AssetEditor.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`, `get__api_v1_assets__assetId__photo`, `get__api_v1_operations__key_`, `post__api_v1_nearby_preview`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#7-الصورة-والاتساق), [data](Data-Model.md#8-photo-storage-boundary--ed-04--v03).

**Validation / security:** One optional decoded JPEG/PNG up to5,000,000bytes inclusive; reject MIME/signature mismatch. Protected photo reads. Number/date immutable. A condition change creates no maintenance workflow.

**Errors / transactions / concurrency:** Lock/version-check asset and commit bytes/metadata/outcome together. Failed replacement preserves old bytes.412 retains in-memory edits and requires latest-state review; no merge. Decode/resource failure offers explicit keep/retry/remove; unknown transport outcome cannot be called success.

**Order:** T-02-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes. Slices: T-02-02-02.a foundation/data or setup; T-02-02-02.b service/security or checks; T-02-02-02.c UI/integration/evidence.

**Tests / Done:** Valid JPEG/PNG at4,999,999/5,000,000/5,000,001bytes; spoofed content; failed replacement retains old photo; explicit remove; competing edits412; nonspatial edit during tile outage; changed condition only affects asset/views. Planned TC-14 TC-15 TC-16 TC-17 TC-40 TC-43 TC-45. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-02-03-01

[Deliver confirmed soft deletion and consistent exclusion](https://github.com/Xsamii/geoassets/issues/36) — US-02-03 / F-02. FR-13 FR-14; AC-18 AC-19 AC-31 AC-34 AC-48.

**Method / components:** Implement confirmed DELETE as soft deletion/version increment; apply active-row predicates to list/search/map/detail/photo/dashboard/proximity. Retain the number/category link; no restore UI. Components: Asset deletion service, React confirmation, Active read predicates.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`, `get__api_v1_assets__assetId__photo`, `post__api_v1_asset_queries`, `get__api_v1_dashboard`, `post__api_v1_nearby_preview`, `get__api_v1_operations__key_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Administrator only; no mandatory deletion reason. Cancelling confirmation sends no write. Out-of-service remains active. Deleted assets still prevent category deletion.

**Errors / transactions / concurrency:** If-Match/row lock/outcome are atomic.412/404 cannot resurrect a row. Lost delete response is recovered via operation outcome. Invalidate clients only after confirmed success.

**Order:** T-01-01-01, T-03-01-01, T-02-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Cancel versus confirm; absence from every active read; category linked only to deleted asset still blocked; old PUT after delete rejected; repeated same delete key has one effect. Planned TC-18 TC-19 TC-31 TC-34 TC-48. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.5–1h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-02-03-02

[Verify deletion across views and stale requests](https://github.com/Xsamii/geoassets/issues/37) — US-02-03 / F-02. FR-13 FR-14; AC-18 AC-19 AC-31 AC-34 AC-48.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Cancel versus confirm; absence from every active read; category linked only to deleted asset still blocked; old PUT after delete rejected; repeated same delete key has one effect. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Asset deletion service, React confirmation, Active read predicates.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`, `get__api_v1_assets__assetId__photo`, `post__api_v1_asset_queries`, `get__api_v1_dashboard`, `post__api_v1_nearby_preview`, `get__api_v1_operations__key_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Administrator only; no mandatory deletion reason. Cancelling confirmation sends no write. Out-of-service remains active. Deleted assets still prevent category deletion.

**Errors / transactions / concurrency:** If-Match/row lock/outcome are atomic.412/404 cannot resurrect a row. Lost delete response is recovered via operation outcome. Invalidate clients only after confirmed success.

**Order:** T-02-03-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Cancel versus confirm; absence from every active read; category linked only to deleted asset still blocked; old PUT after delete rejected; repeated same delete key has one effect. Planned TC-18 TC-19 TC-31 TC-34 TC-48. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-03-01-01

[Deliver bilingual category creation and editing](https://github.com/Xsamii/geoassets/issues/39) — US-03-01 / F-03. FR-16 FR-18 FR-32; AC-20 AC-21 AC-38 AC-56.

**Method / components:** Implement flat bilingual category create/edit and a shared current catalogue used by selectors. Store ordinal C-collated unique names per language; assets retain category IDs on rename. Components: Category service, React category forms/catalogue, Category FK.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_categories`, `post__api_v1_categories`, `get__api_v1_categories__categoryId_`, `put__api_v1_categories__categoryId_`, `delete__api_v1_categories__categoryId_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Both names trimmed1–50scalars; no forced character language, search normalization or hierarchy. Administrator writes, authenticated reads.

**Errors / transactions / concurrency:** Unique constraints arbitrate concurrent names as409; If-Match guards edits as412; data/outcome share transaction. Rename does not copy names into asset records; refresh catalogue after commit.

**Order:** T-01-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** 49/50/51scalars, missing/blank and exact duplicates; concurrent inserts; Arabic ة/ه and case differences follow ordinal uniqueness, not search equivalence; referenced assets keep IDs after rename. Planned TC-20 TC-21 TC-38 TC-56. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–3.5h; human 0.5–1h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-03-01-02

[Verify names and existing asset references](https://github.com/Xsamii/geoassets/issues/40) — US-03-01 / F-03. FR-16 FR-18 FR-32; AC-20 AC-21 AC-38 AC-56.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: 49/50/51scalars, missing/blank and exact duplicates; concurrent inserts; Arabic ة/ه and case differences follow ordinal uniqueness, not search equivalence; referenced assets keep IDs after rename. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Category service, React category forms/catalogue, Category FK.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_categories`, `post__api_v1_categories`, `get__api_v1_categories__categoryId_`, `put__api_v1_categories__categoryId_`, `delete__api_v1_categories__categoryId_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Both names trimmed1–50scalars; no forced character language, search normalization or hierarchy. Administrator writes, authenticated reads.

**Errors / transactions / concurrency:** Unique constraints arbitrate concurrent names as409; If-Match guards edits as412; data/outcome share transaction. Rename does not copy names into asset records; refresh catalogue after commit.

**Order:** T-03-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** 49/50/51scalars, missing/blank and exact duplicates; concurrent inserts; Arabic ة/ه and case differences follow ordinal uniqueness, not search equivalence; referenced assets keep IDs after rename. Planned TC-20 TC-21 TC-38 TC-56. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-03-02-01

[Deliver category deletion eligibility and clear rejection](https://github.com/Xsamii/geoassets/issues/42) — US-03-02 / F-03. FR-17 FR-18; AC-22 AC-23.

**Method / components:** Delete categories through authoritative FK RESTRICT, not a UI count. Map linked-reference failures clearly without auto-moving assets. Components: Category deletion service, FK exception mapping, React delete feedback.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_categories__categoryId_`, `put__api_v1_categories__categoryId_`, `delete__api_v1_categories__categoryId_`, `post__api_v1_assets`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Only an entirely unreferenced category can be deleted; active and soft-deleted references both block. Administrator/CSRF/If-Match required.

**Errors / transactions / concurrency:** Delete row lock and asset-insert FK/key-share serialize through commit. FK conflict409 and stale412 leave consistent links; no dangling category or automatic reassignment.

**Order:** T-01-01-01, T-03-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Unlinked deletion succeeds; active/deleted-only references reject; two-connection delete versus asset-create race must leave either a referenced category or a rejected asset, never an orphan. Planned TC-22 TC-23. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.5–1h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-03-02-02

[Verify historical references and deletion races](https://github.com/Xsamii/geoassets/issues/43) — US-03-02 / F-03. FR-17 FR-18; AC-22 AC-23.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Unlinked deletion succeeds; active/deleted-only references reject; two-connection delete versus asset-create race must leave either a referenced category or a rejected asset, never an orphan. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Category deletion service, FK exception mapping, React delete feedback.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_categories__categoryId_`, `put__api_v1_categories__categoryId_`, `delete__api_v1_categories__categoryId_`, `post__api_v1_assets`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Only an entirely unreferenced category can be deleted; active and soft-deleted references both block. Administrator/CSRF/If-Match required.

**Errors / transactions / concurrency:** Delete row lock and asset-insert FK/key-share serialize through commit. FK conflict409 and stale412 leave consistent links; no dangling category or automatic reassignment.

**Order:** T-03-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Unlinked deletion succeeds; active/deleted-only references reject; two-connection delete versus asset-create race must leave either a referenced category or a rejected asset, never an orphan. Planned TC-22 TC-23. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-04-01-01

[Deliver approved partial and normalized search](https://github.com/Xsamii/geoassets/issues/45) — US-04-01 / F-04. FR-19; AC-24 AC-25 AC-26 AC-41.

**Method / components:** Implement the documented search-only normalization, transactional derived fields and parameterized literal substring matching. Review pg_trgm index/query plans on the real DB later. Components: Normalization, Asset query projection, Derived columns/GIN, React search.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_asset_queries`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** Name OR number, then AND other filters. English case, approved Arabic groups/diacritics/tatweel only. Escape literal%/_/backslash; preserve source names; exclude deleted rows; authenticated CSRF-protected read POST.

**Errors / transactions / concurrency:** One statement-consistent SELECT; invalid filter422, dependency failure503, genuine zero results200. Source/derived values update in one transaction. Latest queryId protects client state.

**Order:** T-02-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Independent examples for each Arabic group; Pole/POLE/pole; literal wildcard characters; partial number; deleted/zero results; confirm category uniqueness unchanged; EXPLAIN at10k/50k without assuming an index is used. Planned TC-24 TC-25 TC-26 TC-41. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.5–1h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-04-01-02

[Verify a bilingual search example set](https://github.com/Xsamii/geoassets/issues/46) — US-04-01 / F-04. FR-19; AC-24 AC-25 AC-26 AC-41.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Independent examples for each Arabic group; Pole/POLE/pole; literal wildcard characters; partial number; deleted/zero results; confirm category uniqueness unchanged; EXPLAIN at10k/50k without assuming an index is used. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Normalization, Asset query projection, Derived columns/GIN, React search.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_asset_queries`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** Name OR number, then AND other filters. English case, approved Arabic groups/diacritics/tatweel only. Escape literal%/_/backslash; preserve source names; exclude deleted rows; authenticated CSRF-protected read POST.

**Errors / transactions / concurrency:** One statement-consistent SELECT; invalid filter422, dependency failure503, genuine zero results200. Source/derived values update in one transaction. Latest queryId protects client state.

**Order:** T-04-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Independent examples for each Arabic group; Pole/POLE/pole; literal wildcard characters; partial number; deleted/zero results; confirm category uniqueness unchanged; EXPLAIN at10k/50k without assuming an index is used. Planned TC-24 TC-25 TC-26 TC-41. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-04-02-01

[Deliver shared list/map filters and date semantics](https://github.com/Xsamii/geoassets/issues/48) — US-04-02 / F-04. FR-20 FR-21 FR-33; AC-27 AC-28 AC-41.

**Method / components:** Use one applied-filter state and one complete AssetSearchResult. Convert Riyadh dates to a half-open UTC range; client list pages and map consume the same items/queryId after full response parsing. Components: Query service, React filter/query state, List/map dataset adapter, Riyadh date conversion.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_asset_queries`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** AND category/status/date/search; inclusive local date endpoints, one-sided ranges allowed, reversed range422. No viewport filtering, silent result cap or stored query snapshot.

**Errors / transactions / concurrency:** Cancel prior fetch and ignore any old queryId response even if cancellation fails. Incomplete JSON/count mismatch preserves the previous labelled-old dataset. Details are live and can differ from an earlier asOf observation.

**Order:** T-04-01-01, T-08-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Riyadh midnight/end-of-day; one-sided/reversed ranges; delayed A after B; truncated response; exact map/list ID equality with co-located and zero/all10k matches; complete50k payload with no business cap. Planned TC-27 TC-28 TC-41. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 2–5h; human 0.5–1.25h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-04-02-02

[Verify combined filters and Riyadh date edges](https://github.com/Xsamii/geoassets/issues/49) — US-04-02 / F-04. FR-20 FR-21 FR-33; AC-27 AC-28 AC-41.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Riyadh midnight/end-of-day; one-sided/reversed ranges; delayed A after B; truncated response; exact map/list ID equality with co-located and zero/all10k matches; complete50k payload with no business cap. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Query service, React filter/query state, List/map dataset adapter, Riyadh date conversion.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_asset_queries`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** AND category/status/date/search; inclusive local date endpoints, one-sided ranges allowed, reversed range422. No viewport filtering, silent result cap or stored query snapshot.

**Errors / transactions / concurrency:** Cancel prior fetch and ignore any old queryId response even if cancellation fails. Incomplete JSON/count mismatch preserves the previous labelled-old dataset. Details are live and can differ from an earlier asOf observation.

**Order:** T-04-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Riyadh midnight/end-of-day; one-sided/reversed ranges; delayed A after B; truncated response; exact map/list ID equality with co-located and zero/all10k matches; complete50k payload with no business cap. Planned TC-27 TC-28 TC-41. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-05-01-01

[Review map and boundary options then deliver valid location selection](https://github.com/Xsamii/geoassets/issues/51) — US-05-01 / F-05. FR-22 FR-23 FR-25; AC-12 AC-29 AC-42.

**Method / components:** Load the pinned reviewed Saudi reference boundary into BOUNDARY_VERSION after G3; implement server ST_Covers and coordinate validation. Add Leaflet point selection and licensed OSM raster configuration; validation does not depend on tiles. Components: Geography service, Boundary loader/version metadata, React location picker, Basemap configuration.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_assets`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`, `post__api_v1_nearby_preview`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** Finite lon/lat in WGS84 with explicit axis order; inside/on reference boundary accepted, outside rejected without buffer. No GPS/user-distance requirement. Keep attribution visible.

**Errors / transactions / concurrency:** Missing/invalid boundary fails closed503. Capture active boundary version during write. Tile failure keeps search/list/detail available; no create without valid point, but eligible nonspatial edit can continue.

**Order:** T-01-01-01, T-03-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Real PostGIS inside/on/outside mainland/coast/Farasan fixtures with checksum; swapped axes/NaN rejected; tile failure versus boundary failure distinguished; no paid key. Offline source inspection is not this application test. Planned TC-12 TC-29 TC-42. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 2.5–6h; human 0.75–1.5h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-05-01-02

[Verify geographic boundaries and unavailable-map behaviour](https://github.com/Xsamii/geoassets/issues/52) — US-05-01 / F-05. FR-22 FR-23 FR-25; AC-12 AC-29 AC-42.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Real PostGIS inside/on/outside mainland/coast/Farasan fixtures with checksum; swapped axes/NaN rejected; tile failure versus boundary failure distinguished; no paid key. Offline source inspection is not this application test. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Geography service, Boundary loader/version metadata, React location picker, Basemap configuration.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_assets`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`, `post__api_v1_nearby_preview`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** Finite lon/lat in WGS84 with explicit axis order; inside/on reference boundary accepted, outside rejected without buffer. No GPS/user-distance requirement. Keep attribution visible.

**Errors / transactions / concurrency:** Missing/invalid boundary fails closed503. Capture active boundary version during write. Tile failure keeps search/list/detail available; no create without valid point, but eligible nonspatial edit can continue.

**Order:** T-05-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Real PostGIS inside/on/outside mainland/coast/Farasan fixtures with checksum; swapped axes/NaN rejected; tile failure versus boundary failure distinguished; no paid key. Offline source inspection is not this application test. Planned TC-12 TC-29 TC-42. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-05-02-01

[Deliver map browsing and asset detail selection](https://github.com/Xsamii/geoassets/issues/54) — US-05-02 / F-05. FR-24 FR-21 FR-15; AC-02 AC-28 AC-42 AC-52.

**Method / components:** Render complete query items as Canvas markers with status legend, accessible result drawer and explicit member selection for identical points. Fetch live details by asset ID; clean Leaflet listeners/layers on React unmount. Components: React map/results/detail drawer, Leaflet lifecycle/Canvas, Shared query adapter.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_asset_queries`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`, `get__api_v1_assets__assetId__photo`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** Authenticated browse for both roles; status text/icon beyond color; every matched asset reachable, including exact co-location. Global indicators are separate from filters.

**Errors / transactions / concurrency:** Use latest queryId atomically with list; tiles failing do not erase results. Live detail404 refreshes stale selection; escape popup text. Avoid50k DOM nodes; no silent viewport or first-page substitution.

**Order:** T-02-01-01, T-05-01-01, T-04-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Select every co-located member; exact list/map ID set; phone pan/tap versus page scroll; keyboard focus; unmount/remount listener cleanup; tile outage fallback; real visual/device review remains separate. Planned TC-02 TC-28 TC-42 TC-52. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 2.5–6h; human 0.75–1.5h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-05-02-02

[Verify mobile map interaction and map/list fallback](https://github.com/Xsamii/geoassets/issues/55) — US-05-02 / F-05. FR-24 FR-21 FR-15; AC-02 AC-28 AC-42 AC-52.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Select every co-located member; exact list/map ID set; phone pan/tap versus page scroll; keyboard focus; unmount/remount listener cleanup; tile outage fallback; real visual/device review remains separate. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, React map/results/detail drawer, Leaflet lifecycle/Canvas, Shared query adapter.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_asset_queries`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`, `get__api_v1_assets__assetId__photo`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** Authenticated browse for both roles; status text/icon beyond color; every matched asset reachable, including exact co-location. Global indicators are separate from filters.

**Errors / transactions / concurrency:** Use latest queryId atomically with list; tiles failing do not erase results. Live detail404 refreshes stale selection; escape popup text. Avoid50k DOM nodes; no silent viewport or first-page substitution.

**Order:** T-05-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Select every co-located member; exact list/map ID set; phone pan/tap versus page scroll; keyboard focus; unmount/remount listener cleanup; tile outage fallback; real visual/device review remains separate. Planned TC-02 TC-28 TC-42 TC-52. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-06-01-01

[Deliver the inclusive 10-metre warning and explicit continuation](https://github.com/Xsamii/geoassets/issues/57) — US-06-01 / F-06. FR-26 FR-28; AC-30 AC-31 AC-33 AC-44.

**Method / components:** Implement parameterized geography ST_DWithin with10.0metres inclusive; preview plus authoritative write-time check. Return candidates and signed payload/actor/version-bound confirmation; explicit continue permits the intended separate asset. Components: Proximity query/service, Confirmation signing, Asset save composition, React warning.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_nearby_preview`, `post__api_v1_assets`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** Same category/nondeleted only, including out_of_service. Do not require override reason or convert warning into uniqueness prohibition. No integer/degree rounding.

**Errors / transactions / concurrency:** Recheck in write transaction. Changed candidates/payload or expired token reissues409 warning; unavailable check503 prevents write. Valid confirmed write commits with operation key; no write on warning.

**Order:** T-02-01-01, T-05-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Independent geodesic9.9/10/10.1m fixtures; different category/deleted excluded, out_of_service included; continue succeeds without reason; token tampering/changed candidates rewarn; check outage not empty200. Planned TC-30 TC-31 TC-33 TC-44. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 2.5–6h; human 0.75–1.5h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-06-01-02

[Verify proximity threshold and inclusion rules](https://github.com/Xsamii/geoassets/issues/58) — US-06-01 / F-06. FR-26 FR-28; AC-30 AC-31 AC-33 AC-44.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Independent geodesic9.9/10/10.1m fixtures; different category/deleted excluded, out_of_service included; continue succeeds without reason; token tampering/changed candidates rewarn; check outage not empty200. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Proximity query/service, Confirmation signing, Asset save composition, React warning.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_nearby_preview`, `post__api_v1_assets`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** Same category/nondeleted only, including out_of_service. Do not require override reason or convert warning into uniqueness prohibition. No integer/degree rounding.

**Errors / transactions / concurrency:** Recheck in write transaction. Changed candidates/payload or expired token reissues409 warning; unavailable check503 prevents write. Valid confirmed write commits with operation key; no write on warning.

**Order:** T-06-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Independent geodesic9.9/10/10.1m fixtures; different category/deleted excluded, out_of_service included; continue succeeds without reason; token tampering/changed candidates rewarn; check outage not empty200. Planned TC-30 TC-31 TC-33 TC-44. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-06-02-01

[Deliver edit-time rechecking and approved check-outage behaviour](https://github.com/Xsamii/geoassets/issues/60) — US-06-02 / F-06. FR-27 FR-28 FR-35; AC-32 AC-44.

**Method / components:** Compose proximity for edits when point/category changes; exclude the current ID. Preserve allowed nonspatial edit path when saved location remains valid and no required check is unavailable. Components: Edit/proximity orchestration, React save warning states, Boundary/current-row validator.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_nearby_preview`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** New category/point drives comparison; exclude self. An unavailable required check blocks save temporarily, preserving inputs; no duplicate reason field.

**Errors / transactions / concurrency:** Row/version/category locks and authoritative recheck follow Data Model ordering. Candidate change invalidates confirmation, stale edit412 needs explicit latest-state review. Tile outage alone is not proximity outage.

**Order:** T-02-01-01, T-05-01-01, T-06-01-01, T-02-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Self-only yields no warning; changed category picks new peers; changed point rechecks; nonspatial edit during tile failure; failed required check prevents write with retry and no lost input. Planned TC-32 TC-44. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 2–5h; human 0.5–1.25h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-06-02-02

[Verify self-exclusion, changed categories and check failures](https://github.com/Xsamii/geoassets/issues/61) — US-06-02 / F-06. FR-27 FR-28 FR-35; AC-32 AC-44.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Self-only yields no warning; changed category picks new peers; changed point rechecks; nonspatial edit during tile failure; failed required check prevents write with retry and no lost input. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Edit/proximity orchestration, React save warning states, Boundary/current-row validator.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_nearby_preview`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** New category/point drives comparison; exclude self. An unavailable required check blocks save temporarily, preserving inputs; no duplicate reason field.

**Errors / transactions / concurrency:** Row/version/category locks and authoritative recheck follow Data Model ordering. Candidate change invalidates confirmation, stale edit412 needs explicit latest-state review. Tile outage alone is not proximity outage.

**Order:** T-06-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Self-only yields no warning; changed category picks new peers; changed point rechecks; nonspatial edit during tile failure; failed required check prevents write with retry and no lost input. Planned TC-32 TC-44. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-07-01-01

[Deliver global dashboard totals and distributions](https://github.com/Xsamii/geoassets/issues/63) — US-07-01 / F-07. FR-29 FR-30; AC-34 AC-35 AC-41.

**Method / components:** Build a global nondeleted aggregation for total/category/condition, returning consistent counts from one SQL statement. Render zero states and existing category labels from the current catalogue. Components: Dashboard query, React indicator cards/category/status summaries.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_dashboard`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Include all three conditions, exclude soft-deleted assets; both roles read. List filters never alter global totals; no live push/drill-down requirement.

**Errors / transactions / concurrency:** Single statement/MVCC observation prevents mixed totals; errors503 are not zeros. Refresh on page open/manual refresh or confirmed mutation invalidation, not optimistic writes.

**Order:** T-02-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Known independent counts; category/status sums equal total; zero assets/categories with no active assets; out_of_service included; change/delete then refresh; applied list filter leaves dashboard global. Planned TC-34 TC-35 TC-41. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.5–1h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-07-01-02

[Verify totals after asset changes and with no records](https://github.com/Xsamii/geoassets/issues/64) — US-07-01 / F-07. FR-29 FR-30; AC-34 AC-35 AC-41.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Known independent counts; category/status sums equal total; zero assets/categories with no active assets; out_of_service included; change/delete then refresh; applied list filter leaves dashboard global. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Dashboard query, React indicator cards/category/status summaries.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_dashboard`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Include all three conditions, exclude soft-deleted assets; both roles read. List filters never alter global totals; no live push/drill-down requirement.

**Errors / transactions / concurrency:** Single statement/MVCC observation prevents mixed totals; errors503 are not zeros. Refresh on page open/manual refresh or confirmed mutation invalidation, not optimistic writes.

**Order:** T-07-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Known independent counts; category/status sums equal total; zero assets/categories with no active assets; out_of_service included; change/delete then refresh; applied list filter leaves dashboard global. Planned TC-34 TC-35 TC-41. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-08-01-01

[Deliver complete bilingual interface and local preference](https://github.com/Xsamii/geoassets/issues/66) — US-08-01 / F-08. FR-31 FR-32; AC-36 AC-37 AC-38 AC-51.

**Method / components:** Introduce Arabic-default i18n resources and RTL/LTR direction from the first UI slice; store language-only local preference. Bind category label to current locale without translating user-entered name/notes. Components: React i18n/layout, Reusable design tokens/components, Category label adapter.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_categories`, `post__api_v1_categories`, `post__api_v1_asset_queries`, `get__api_v1_dashboard`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Translate controls/errors/conditions and accessible names; no account-locale synchronization or content translation. No credentials/protected cache in language storage.

**Errors / transactions / concurrency:** Invalid/missing preference falls back to Arabic. Locale change must not submit forms or reset applied filters/drafts; API errors use stable codes for localized messages.

**Order:** T-01-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Fresh browser Arabic; English retained on reopen; all major pages/errors in both directions; category changes language but asset name/notes remain exact; keyboard/touch and visible attribution survive RTL. Planned TC-36 TC-37 TC-38 TC-51. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.5–1h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-08-01-02

[Verify language coverage and retained choice](https://github.com/Xsamii/geoassets/issues/67) — US-08-01 / F-08. FR-31 FR-32; AC-36 AC-37 AC-38 AC-51.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Fresh browser Arabic; English retained on reopen; all major pages/errors in both directions; category changes language but asset name/notes remain exact; keyboard/touch and visible attribution survive RTL. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, React i18n/layout, Reusable design tokens/components, Category label adapter.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_categories`, `post__api_v1_categories`, `post__api_v1_asset_queries`, `get__api_v1_dashboard`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Translate controls/errors/conditions and accessible names; no account-locale synchronization or content translation. No credentials/protected cache in language storage.

**Errors / transactions / concurrency:** Invalid/missing preference falls back to Arabic. Locale change must not submit forms or reset applied filters/drafts; API errors use stable codes for localized messages.

**Order:** T-08-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Fresh browser Arabic; English retained on reopen; all major pages/errors in both directions; category changes language but asset name/notes remain exact; keyboard/touch and visible attribution survive RTL. Planned TC-36 TC-37 TC-38 TC-51. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-08-02-01

[Deliver Gregorian Riyadh date presentation](https://github.com/Xsamii/geoassets/issues/69) — US-08-02 / F-08. FR-10 FR-33 FR-20; AC-11 AC-27 AC-39.

**Method / components:** Format immutable registeredAt using Gregorian DD/MM/YYYY and Asia/Riyadh, independent of browser timezone. Reuse the filter conversion boundary without string-comparing displayed dates. Components: Date formatter/converter, React asset detail/list/date inputs.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_asset_queries`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Registration UTC comes only from server; edit cannot change it. Gregorian format, not browser-locale calendar; one-sided/inclusive filters remain supported.

**Errors / transactions / concurrency:** Reject invalid date/range as422 field errors rather than normalizing silently. Formatter failure cannot overwrite server timestamps. No client clock used for registration.

**Order:** T-01-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** UTC21:00 Riyadh next-day boundary, month/year transition; browsers in different timezones show same date; edit preserves registeredAt; from/to inclusivity agrees with displayed day. Planned TC-11 TC-27 TC-39. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.5–1h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-08-02-02

[Verify local-midnight and immutable-date cases](https://github.com/Xsamii/geoassets/issues/70) — US-08-02 / F-08. FR-10 FR-33 FR-20; AC-11 AC-27 AC-39.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: UTC21:00 Riyadh next-day boundary, month/year transition; browsers in different timezones show same date; edit preserves registeredAt; from/to inclusivity agrees with displayed day. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Date formatter/converter, React asset detail/list/date inputs.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_asset_queries`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Registration UTC comes only from server; edit cannot change it. Gregorian format, not browser-locale calendar; one-sided/inclusive filters remain supported.

**Errors / transactions / concurrency:** Reject invalid date/range as422 field errors rather than normalizing silently. Formatter failure cannot overwrite server timestamps. No client clock used for registration.

**Order:** T-08-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** UTC21:00 Riyadh next-day boundary, month/year transition; browsers in different timezones show same date; edit preserves registeredAt; from/to inclusivity agrees with displayed day. Planned TC-11 TC-27 TC-39. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1–3h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-09-01-01

[Deliver approved failure, retry and concurrent-edit behaviour](https://github.com/Xsamii/geoassets/issues/72) — US-09-01 / F-09. FR-34 FR-35; AC-17 AC-42 AC-43 AC-44 AC-45 AC-46 AC-47 AC-48.

**Method / components:** Complete the common mutation state machine: pending, confirmed, rejected-no-write, unknown; operation lookup/replay, explicit photo choices and stale/latest review. Do not auto-retry with fresh keys or display optimistic success. Components: React command controller, Outcome API/service, Asset/photo/conflict workflows.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_operations__key_`, `post__api_v1_assets`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`, `post__api_v1_nearby_preview`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Timeout after send is unknown, not failure. Keep original key/payload; no silent photo removal, auto-merge, resurrection or permission bypass. Clear protected state on lost session.

**Errors / transactions / concurrency:** Ledger and business write commit together; replay reauthorizes live. Same key/different payload409; missing outcome202unknown may still be in-flight. Distinguish rejected422/409 from lost transport; canonical hash excludes transient confirmation token.

**Order:** T-02-02-01, T-06-02-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Fault injection before commit and after commit/before response; delayed retry creates one; tampered reused key rejected;412 retains draft; delete/revoke while editor open; image failure plus text changes needs explicit decision. Planned TC-17 TC-42 TC-43 TC-44 TC-45 TC-46 TC-47 TC-48. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 2.5–6h; human 0.75–1.5h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-09-01-02

[Verify interruption and concurrency scenarios end to end](https://github.com/Xsamii/geoassets/issues/73) — US-09-01 / F-09. FR-34 FR-35; AC-17 AC-42 AC-43 AC-44 AC-45 AC-46 AC-47 AC-48.

**Method / components:** Author independent expected fixtures and executable checks for the linked implementation task; inspect persistence/API/browser outcomes, not only helper calls. Reproduce: Fault injection before commit and after commit/before response; delayed retry creates one; tampered reused key rejected;412 retains draft; delete/revoke while editor open; image failure plus text changes needs explicit decision. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, React command controller, Outcome API/service, Asset/photo/conflict workflows.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_operations__key_`, `post__api_v1_assets`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`, `post__api_v1_nearby_preview`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Timeout after send is unknown, not failure. Keep original key/payload; no silent photo removal, auto-merge, resurrection or permission bypass. Clear protected state on lost session.

**Errors / transactions / concurrency:** Ledger and business write commit together; replay reauthorizes live. Same key/different payload409; missing outcome202unknown may still be in-flight. Distinguish rejected422/409 from lost transport; canonical hash excludes transient confirmation token.

**Order:** T-09-01-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Fault injection before commit and after commit/before response; delayed retry creates one; tampered reused key rejected;412 retains draft; delete/revoke while editor open; image failure plus text changes needs explicit decision. Planned TC-17 TC-42 TC-43 TC-44 TC-45 TC-46 TC-47 TC-48. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.25–0.75h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-09-02-01

[Define measurement conditions and operational/security recommendations](https://github.com/Xsamii/geoassets/issues/75) — US-09-02 / F-09. FR-36; NFR-01 through NFR-10; AC-49 AC-50 AC-51 AC-52 AC-53 AC-54.

**Method / components:** After G3 establish reproducible build/CI, sanitized logs, HTTPS/session settings and runnable-delivery runbook. Slices: test environment, security/configuration, evidence/release wiring; no infrastructure procurement. Components: Build/CI configuration, Technical/security logs, Runnable package/runbook, Quality ledger.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_auth_session`, `get__api_v1_auth_csrf`, `get__api_v1_operations__key_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Keep secret/credential/photo/notes data out of logs; least-privilege DB and protected session/CSRF. AC53 requires bounded recommendations, not a new production SLA or purge job.

**Errors / transactions / concurrency:** Missing mandatory environment/check reports NOT RUN/nonzero; never PASS from absent tools. Preserve failed evidence, link bug/fix/retest and reopen affected readiness. Backup instructions distinguish actual restore result from a runbook.

**Order:** G3 approval, then start foundation. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes. Slices: T-09-02-01.a foundation/data or setup; T-09-02-01.b service/security or checks; T-09-02-01.c UI/integration/evidence.

**Tests / Done:** Check artifact/config/first-admin recovery guidance, actual access/log security, compatibility and accessibility matrix; no mandatory test skipped as PASS. Current engineering scripts cannot replace application tests. Planned TC-49 TC-50 TC-51 TC-52 TC-53 TC-54. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 3–7h; human 0.75–1.5h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-09-02-02

[Execute quality checks and capture acceptance evidence](https://github.com/Xsamii/geoassets/issues/76) — US-09-02 / F-09. FR-36; NFR-01 through NFR-10; AC-49 AC-50 AC-51 AC-52 AC-53 AC-54.

**Method / components:** Aggregate every mandatory executed subcase and perform cross-feature security/browser/accessibility/runnable-delivery review. Slices: security/access matrix; browser/device/visual; acceptance evidence and release gate. Automated results cannot supply human visual/UAT approval. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Build/CI configuration, Technical/security logs, Runnable package/runbook, Quality ledger.

**Contracts:** [OpenAPI](openapi.json) operations `get__api_v1_auth_session`, `get__api_v1_auth_csrf`, `get__api_v1_operations__key_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن).

**Validation / security:** Keep secret/credential/photo/notes data out of logs; least-privilege DB and protected session/CSRF. AC53 requires bounded recommendations, not a new production SLA or purge job.

**Errors / transactions / concurrency:** Missing mandatory environment/check reports NOT RUN/nonzero; never PASS from absent tools. Preserve failed evidence, link bug/fix/retest and reopen affected readiness. Backup instructions distinguish actual restore result from a runbook.

**Order:** T-01-01-02, T-01-02-02, T-01-03-02, T-02-01-02, T-02-02-02, T-02-03-02, T-03-01-02, T-03-02-02, T-04-01-02, T-04-02-02, T-05-01-02, T-05-02-02, T-06-01-02, T-06-02-02, T-07-01-02, T-08-01-02, T-08-02-02, T-09-01-02, T-09-03-02. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes. Slices: T-09-02-02.a foundation/data or setup; T-09-02-02.b service/security or checks; T-09-02-02.c UI/integration/evidence.

**Tests / Done:** Check artifact/config/first-admin recovery guidance, actual access/log security, compatibility and accessibility matrix; no mandatory test skipped as PASS. Current engineering scripts cannot replace application tests. Planned TC-49 TC-50 TC-51 TC-52 TC-53 TC-54. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.75–1.5h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-09-03-01

[Document growth rationale and the two measurement scenarios](https://github.com/Xsamii/geoassets/issues/84) — US-09-03 / F-09. NFR-03 NFR-11; AC-49 AC-50 AC-55.

**Method / components:** Prepare deterministic50accounts/10kassets and250/50k fixtures, indexes/payload/Canvas profiling and growth rationale. Measure complete page/search later with exact environment/raw samples; no synthetic serialization-to-latency inference. Components: Load fixtures/measurement harness, Query/index/payload/render profiling, Growth report.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_asset_queries`, `get__api_v1_dashboard`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** Baseline≤3s pages/≤2s search remains. Account count is not simultaneous load. Growth has measurement/documentation, not automatically the baseline threshold or a50k business limit.

**Errors / transactions / concurrency:** Use local licensed tile fixture for repeatable load tests; no bulk load on OSM. Separate normal real-map timing samples including tiles. Any baseline failure is a linked defect/fix/retest, no cap or waived slow sample.

**Order:** G3 approval, then start foundation. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Cold/warm, zero/few/all matches, Arabic/date filters, co-located points and photo-heavy sensitivity; proposed10active initial/25growth plus sensitivity, exact raw timings/errors/versions; report third-party time and full result readiness. Planned TC-49 TC-50 TC-55. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.5–1h; machine 0.25–1h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**

## T-09-03-02

[Measure and document initial and larger-size performance](https://github.com/Xsamii/geoassets/issues/85) — US-09-03 / F-09. NFR-03 NFR-11; AC-49 AC-50 AC-55.

**Method / components:** Execute the two real-app size scenarios after integrated queries/map are available; save raw latency/payload/memory/error samples, profile failures, fix and retest without relaxing targets. Offline source/payload checks are not load-test evidence. Components: Real PostgreSQL/PostGIS integration fixtures, API/browser checks, Acceptance/defect evidence, Load fixtures/measurement harness, Query/index/payload/render profiling, Growth report.

**Contracts:** [OpenAPI](openapi.json) operations `post__api_v1_asset_queries`, `get__api_v1_dashboard`, `get__api_v1_assets__assetId_`, `put__api_v1_assets__assetId_`, `delete__api_v1_assets__assetId_`; [data](Data-Model.md#2-الحقول-والقيود-والفهارس), [data](Data-Model.md#5-معاملات-الكتابة-والتزامن), [data](Data-Model.md#3-القراءة-والتاريخ-والبحث), [data](Data-Model.md#4-الموقع-والتقارب).

**Validation / security:** Baseline≤3s pages/≤2s search remains. Account count is not simultaneous load. Growth has measurement/documentation, not automatically the baseline threshold or a50k business limit.

**Errors / transactions / concurrency:** Use local licensed tile fixture for repeatable load tests; no bulk load on OSM. Separate normal real-map timing samples including tiles. Any baseline failure is a linked defect/fix/retest, no cap or waived slow sample.

**Order:** T-04-02-02, T-05-02-02, T-09-03-01. After G3 and all listed predecessor delivery evidence; shared integration blocks Feature completion even if a local slice passes.

**Tests / Done:** Cold/warm, zero/few/all matches, Arabic/date filters, co-located points and photo-heavy sensitivity; proposed10active initial/25growth plus sensitivity, exact raw timings/errors/versions; report third-party time and full result readiness. Planned TC-49 TC-50 TC-55. Reviewed change/checks for this task; all task-owned subcases listed in independentTestExamples executed with observed evidence in the real relevant environment (TC IDs are parent references, not full AC ownership); bugs fixed and retested; FR/AC/TC/run/commit links updated. Unrun/failed mandatory scope stays unmet. Parent Feature waits for all integration dependencies and acceptance.

**Ownership / forecast:** Draft/review changes and meaningful checks; run authorized automation, inspect failures, fix/retest and update traceability. No approval or PASS invented. Approve G3 before coding; review security/transactions/migrations/licenses and independent expectations; perform available physical-device/visual/UAT decisions. Review time is not assumed already spent. AI 1.5–4h; human 0.75–1.5h; machine 0.5–2h. Waiting unknown. One bounded correction/retest cycle included; recalibrate after first3–5 verified tasks. **Blocked / NOT RUN.**
