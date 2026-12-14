# RB-T03 — Reservation create and cancel

**Status:** Proposed technical specification; engineering approval pending. Planning only: no application, tests, migrations or runtime checks have been executed.

**Approved scope:** RB-FR03 creates reservations; RB-FR04 cancels them. RB-AC03 permits adjacent intervals and forbids overlapping confirmed reservations for one room, including concurrent requests. RB-AC04 covers ownership/admin cancellation, stale writes and retry after a lost create response. Cancelled reservations do not block availability. Recurrence, email, billing and external calendars are excluded. The design below is proposed, not an additional approved business requirement.

## Prerequisites and delivery boundary

Use the proposed React/TypeScript, ASP.NET Core Web API and PostgreSQL stack only after technical approval. RB-T01 supplies verified session identity/roles; RB-T02 supplies the room catalogue. Confirm their contracts and availability before implementation; there is no application today. Deliver database migration, transactional API operations, minimal create/cancel UI, automated verification and an evidence record after approval.

## Proposed persistence and invariants

- `reservation`: UUID primary key, room foreign key, immutable owner subject from RB-T01, UTC `timestamptz` start/end, status (`confirmed|cancelled`), positive bigint version starting at 1, created/cancelled timestamps and cancelling subject.
- Enforce non-null fields, `start_at < end_at`, valid status and room existence in PostgreSQL. Resolve the authenticated subject using RB-T01's stable identifier; never accept owner or role from request data.
- Use a partial GiST exclusion constraint on room equality and `tstzrange(start_at,end_at,'[)') &&` for confirmed rows. Half-open intervals permit adjacency. Verify migration support for `btree_gist`. The database constraint, not an availability query, arbitrates overlapping concurrent inserts.
- `create_request`: unique (authenticated subject, operation, idempotency key), canonical payload fingerprint, reservation ID and original successful HTTP response. Persist this record atomically with the reservation. Retain successful keys without expiry for this proposal; any retention change needs an explicit retry contract.

## Proposed API contract

All endpoints require authentication; create requires employee authorization. Accept only documented input fields. Parse RFC3339 timestamps and normalize to UTC before comparison/fingerprinting. Do not add past-date or duration restrictions.

**POST /api/reservations** requires `Idempotency-Key` and body `{roomId,startAt,endAt}`. Return 201 with Location, ETag and `{id,roomId,startAt,endAt,status,version}`.

Within one transaction, claim the subject-scoped key using its unique constraint before inserting the reservation. A concurrent claimant waits for the first transaction to commit or roll back. After commit, an identical payload receives the stored original response; a changed payload receives 409. A rolled-back attempt leaves no successful key record. Never acknowledge success before commit. This covers both a lost response and a connection loss with uncertain commit outcome.

**POST /api/reservations/{id}/cancel** requires `If-Match` containing the reservation version. Permit its owner or an administrator. Load and authorize the reservation, then atomically compare version and update status, cancellation audit fields and version. A matching already-cancelled reservation returns its current representation without another transition. Return 200 and current ETag. A stale version always returns 412 without writing; authorized callers receive current state/ETag to refresh before deliberately retrying.

Common responses: 400 malformed interval/body or missing idempotency key; 401 unauthenticated; 403 unauthorized; 404 missing room/reservation; 409 confirmed overlap or key reuse with different payload; 428 missing cancellation precondition; 412 stale precondition. Use stable machine-readable error codes. Handle exclusion/unique conflicts explicitly; unexpected failures roll back and return a generic server error.

## Execution and verification plan

After approval, establish the application/test harness and dependencies, then implement migrations, transactional services/API and UI. The UI preserves a create key across transport retries, generates a new key for a new intent, submits cancellation ETags and displays refreshable conflicts.

Prepare tests before implementing each invariant. Use real PostgreSQL integration tests for transactions and constraints; mocks cannot establish concurrency correctness. Cover:

- RB-AC03: valid interval, equal/reversed endpoints rejected, adjacency on either boundary, overlap/containment, different rooms and cancelled reservations.
- RB-AC03: synchronized competing overlapping creates yield exactly one confirmed reservation; adjacent creates both succeed.
- RB-AC04: owner/admin allowed, another employee denied, unauthenticated requests denied and forged identity/role cannot influence authorization.
- RB-AC04: simultaneous cancellations, stale version leaves newer state intact, missing entities and create/cancel races.
- RB-AC04: lost-response retry and simultaneous identical keys produce one reservation and the same response; changed payload conflicts; failed transactions leave no partial state.
- UI/API integration: successful create/cancel, transport retry and visible validation/conflict handling.

## Completion and responsibility

Record commands, environment, results and evidence against each FR/AC; report failures and unexecuted checks explicitly. Completion requires passing mandatory checks, reviewed migrations/authentication/concurrency handling and human acceptance of the evidence. AI may draft code, tests and documentation; humans approve the technical baseline, review changes and judge acceptance. Estimated effort: 4–6 engineer-days after prerequisites, unmeasured and subject to approval. Measured effort, actual tokens and billed cost are unavailable.

