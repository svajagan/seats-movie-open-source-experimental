# Concurrent booking and seat-hold model

**Status:** Design only. This document does not add holds or change the current in-memory demo.

## State model

A seat for a specific show has one of these logical states:

- **Available** — no active hold and no confirmed booking.
- **Held** — claimed by one hold token until a server-generated expiry.
- **Booked** — attached to a confirmed booking; terminal for that show.

Allowed transitions:

`Available -> Held -> Booked`
`Held -> Available` when the hold expires or is explicitly released.
`Held -> Available` when confirmation fails and the hold is safely released.
`Available -> Booked` may be supported only for a deliberate no-hold flow using the same atomic inventory transaction.

A booked seat never returns to Available through a normal expiry path. Cancellation/refund is a separate, audited state transition and policy.

## Hold creation

The server creates a cryptographically unpredictable hold ID and expiry timestamp. The client cannot choose the owner, expiry, price or final state. A hold is scoped to a show and a complete seat set. The server caps hold duration and seat count and requires authentication before creating a customer-specific hold.

Within one database transaction, lock or conditionally claim all requested seats in deterministic order. If any seat is booked or held by another unexpired hold, roll back the entire request. Never create a partial hold. A uniqueness constraint or conditional update must enforce one active claim per show/seat even when requests race.

## Expiry and cleanup

The authoritative expiry check occurs inside the transaction that attempts to confirm or re-claim a seat; a background cleanup job is only a space-reclamation optimization. Compare expiry against database/server time, not a client clock. An expired hold is treated as available and cannot be confirmed. Cleanup must be idempotent and safe to run more than once.

## Two-customer race

If customers A and B request the same seat concurrently, the database serializes the conditional claim/row lock. Exactly one transaction can create the hold. The loser receives a stable conflict response and refreshes inventory. For a multi-seat request, all seat claims commit together or none do.

## Confirmation and idempotency

Confirmation verifies that the hold belongs to the authenticated customer, has not expired, and still owns every seat. In one transaction, create the booking, change all held seats to booked, and mark the hold consumed. Require an idempotency key so network retries return the original result rather than issuing a second booking.

Payment integration is deliberately outside this design. If payments are considered later, define a separate payment state machine, authorization/capture/refund policy, and reconciliation process; do not hold database locks while waiting on a payment network.

## Required tests before implementation

- Two concurrent holds for the same seat: one winner, one conflict.
- Multi-seat hold with one unavailable seat: no seat is held.
- Hold expires during a confirmation attempt: confirmation fails.
- Cleanup races with confirmation: only one valid transition wins.
- Repeated create/confirm requests with the same idempotency key: stable result.
- A customer cannot confirm or release another customer's hold.
- Process restart does not lose active holds or booked inventory.

The current demo has no holds, authentication or persistent state; this design is not an implementation claim.
