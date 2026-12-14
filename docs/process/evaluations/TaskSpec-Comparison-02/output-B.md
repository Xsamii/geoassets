# RB-T03 — Reservation create/cancel

**State:** planning only; engineering approval pending. No application exists; implementation and application checks are **NOT RUN**.

## Outcome and boundaries

Deliver RB-FR03/RB-FR04: an authenticated employee creates a reservation; its owner or an administrator cancels it. RB-AC03 requires adjacent intervals to succeed and overlapping confirmed reservations for one room to be prevented even concurrently. RB-AC04 requires server-derived identity/role, cancellation authorization, stale-write protection and duplicate-free lost-response retries.

Approved: UTC start precedes end; rooms/reservations must exist; cancelled reservations release availability. Excluded: recurrence, email, billing and external calendars. React/TypeScript, ASP.NET Core and PostgreSQL remain proposals. All contracts and mechanisms below are proposed technical decisions requiring baseline approval.

## Data and contracts

Use server-generated UUID reservation IDs. Reservation fields: `id, roomId, employeeId, startUtc, endUtc, status, version`; status is confirmed/cancelled, initial version 1. Foreign keys reference room and employee identities; enforce `startUtc < endUtc`. Store timestamps with timezone and normalize UTC. Only server code changes owner, status or version.

Prevent overlap with a PostgreSQL GiST exclusion constraint on room equality and `tstzrange(startUtc,endUtc,'[)') &&`, limited to confirmed rows. Review availability/permission for `btree_gist`; inability to install it blocks this proposal. The half-open interval permits adjacency.

- `POST /reservations`: authenticated session; required `Idempotency-Key`; body only `{roomId,startUtc,endUtc}`. Require explicit UTC timestamps. Return 201, Location, representation and strong ETag containing version.
- `POST /reservations/{id}/cancel`: empty body, required `If-Match` ETag. Return 200 with current representation/ETag after cancellation.
- Supporting `GET /reservations/{id}`: owner/admin only; returns representation/ETag for refresh after stale writes.

Reject unknown/protected body fields. Never trust submitted owner or role. Return structured problem responses with stable codes and correlation ID: 400 malformed/invalid interval, 401 missing session, 403 unauthorized cancellation/read, 404 absent room/reservation, 409 overlap or idempotency payload mismatch, 412 stale version, 428 missing precondition. Check resource existence and authorization before exposing reservation details. Return generic 500 for unexpected failures without database details.

## Transactions, retries and recovery

Create uses one database transaction: claim a unique `(employeeId,idempotencyKey)` record; bind it to a canonical payload fingerprint; validate room; insert reservation; persist successful response metadata/body; commit before responding. A same-key concurrent request waits for the winning transaction: identical payload replays the stored 201 response; differing payload returns 409. Rollback leaves no reservation or successful key record. Preserve successful keys for the reservation's lifetime; expiry needs an explicit retry-window decision.

Replay the original creation response even if subsequently cancelled; it records the original outcome. The client refreshes current state. A lost response after commit therefore cannot create another reservation. Different keys still face the database overlap constraint. Map its violation to 409; do not rely on availability prechecks.

Cancel locks the reservation row within a transaction, checks session authorization and supplied version, then changes confirmed to cancelled and increments version atomically. A version mismatch always returns 412 without mutation; a matching already-cancelled row returns unchanged 200. Concurrent cancellations serialize. Create/cancel races resolve through database constraint/transaction ordering; no overlapping confirmed rows may commit.

After rollback, transient failures return a retryable 503 with bounded server retries; exhausted retries retain no partial writes. Clients reuse the same create key. No external side effects are required.

## Delivery order and evidence

RB-T01 verified session/role middleware and RB-T02 catalogue are prerequisites. Confirm their actual interfaces and project scaffold before coding. Sequence reviewable slices under RB-T03: database/contracts; server operations; UI pending/error/refresh/retry behaviour; integrated verification. UI and server work may proceed concurrently only after contracts stabilize. Mechanically validate schema/API references and dependency edges before execution; the supplied dependencies contain no indicated reverse edge.

Future checks link to:
- **RB-AC03:** adjacent endpoints; disjoint intervals; partial/contained/equal overlaps; independent rooms; two synchronized real-database creates where exactly one overlapping request commits.
- **RB-AC04:** owner/admin cancellation; other employee denied; forged owner/role rejected; missing resource; stale cancellation after another committed cancellation preserves state; cancelled slot reusable; concurrent same-key requests and response loss after commit yield one ID; changed-payload replay rejected.
- **RB-FR03/04:** invalid/equal/reversed timestamps, unauthenticated requests, persistence after restart and UI recovery.

Use isolated PostgreSQL integration fixtures and transaction barriers; mocks cannot prove exclusion or commit/retry behaviour. Run approved build, type checks, API/database integration and browser workflow checks once a runtime exists.

## Completion and responsibilities

AI authors implementation, migrations and checks and records commands/results; humans approve technical decisions, review authorization/concurrency/migrations and assess acceptance. Done requires reviewed changes, AC-linked observed evidence, defect/fix/retest records and required checks passing. Failed, blocked and unrun checks remain unmet; exceptions do not confer acceptance.

Provisional forecast after scaffold/dependencies: AI elapsed authoring 4–8 hours; human active review/verification 4–8 hours; machine checks 0.5–1.5 hours; approval waiting unknown. These may overlap and are not measurements. Actual tokens and billed cost are unavailable.

