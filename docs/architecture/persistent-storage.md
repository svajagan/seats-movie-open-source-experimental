# Persistent storage architecture proposal

**Status:** Proposal only. Do not add a database or change the demo runtime until a maintainer approves a separate implementation plan.

## Requirements and invariants

A future service must preserve these rules:

1. A booking reserves every requested seat or none.
2. Inventory and price are authoritative on the server.
3. Two concurrent requests cannot both confirm the same show/seat.
4. Retried client requests must not create duplicate bookings.
5. Expired holds cannot remain unavailable indefinitely.
6. Every state transition must be auditable and recoverable after process restart.

## Options

| Option | Strengths | Trade-offs | Fit |
|---|---|---|---|
| SQLite | Minimal operations, transactions, local development, easy backup | Single-writer model limits write concurrency; deployment topology must respect file locking and durable volumes | Good local integration-test and single-instance option |
| PostgreSQL | Mature transactions, row locks, constraints, migrations, backups, concurrent writers | Requires managed service or operational ownership | Recommended production source of truth |
| Cloudflare D1 | Managed SQLite-compatible database close to Workers | SQLite semantics and platform-specific limits; deployment/runtime coupling; must validate transaction and contention behaviour | Viable only if the application is deliberately redesigned for Workers |
| In-memory map | Zero setup and simple demo | Lost on restart, not shared between processes, no durable audit trail | Keep only for current demo |

## Recommendation

Keep the current in-memory implementation unchanged for the demo. For a future conventional Axum service, use PostgreSQL as the authoritative store. Use SQLite only for local development and isolated tests where the same transaction semantics are exercised. If a future Cloudflare Workers architecture is selected, evaluate D1 separately rather than assuming the current Axum listener can run unchanged on Workers.

## Proposed relational model

- `shows(id, starts_at, currency, seat_price, ...)`
- `seats(show_id, seat_id, ...)` with primary key `(show_id, seat_id)`
- `bookings(id, show_id, status, total_amount, idempotency_key, created_at, ...)`
- `booking_seats(booking_id, show_id, seat_id, ...)` with a uniqueness constraint on the active reservation for `(show_id, seat_id)`
- `schema_migrations(version, applied_at)`

Use integer minor currency units, not floating-point values. Store timestamps with an explicit timezone policy. Add foreign keys and check constraints for valid states and non-negative amounts. A uniqueness constraint, not an application-only pre-check, must be the final protection against double booking.

## Transaction boundary

A booking transaction should:

1. Validate request shape and authenticate/authorize the caller.
2. Claim an idempotency key scoped to the caller and request.
3. Lock or conditionally update every requested seat for the show in deterministic seat-ID order.
4. Confirm all seats are available and not held by another unexpired hold.
5. Calculate the total from the stored show price.
6. Insert the booking and its seat rows.
7. Commit only if every step succeeds; otherwise roll back the entire transaction.

For PostgreSQL, evaluate row-level locking with `SELECT ... FOR UPDATE` or a conditional update that returns the exact claimed row count. Map unique-constraint conflicts to a stable unavailable-seat response. Keep transactions short; do not call payment providers while holding inventory locks.

## Migrations, backups and tests

Use versioned, forward-only migrations reviewed alongside application changes. Test migrations from an empty database and from the previous released schema. Back up the database and point-in-time recovery logs, encrypt backups, define retention and recovery objectives, and rehearse restoration.

Integration tests must use a real transactional database in CI (for example, a disposable PostgreSQL service), not mocks alone. Include concurrent attempts for the same seat, multi-seat rollback, idempotent retries, expired holds, migration upgrades, and restore verification.

## Decision gate

Before implementation, approve the hosting model, database, tenancy model, idempotency semantics, retention/privacy policy, backup objectives, and failure behaviour. No database has been added by this proposal.
