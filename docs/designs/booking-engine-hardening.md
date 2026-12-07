# Booking Engine Hardening — Design Specification

**Status:** Draft — awaiting independent Goldfish review and maintainer approval  
**Workflow:** Google Elephant-Goldfish Model (EGM)  
**Branch:** `egm/booking-engine-hardening-design`  
**Scope:** Rust booking domain and Axum demo API

## 1. Problem statement

The repository already demonstrates an important invariant: a multi-seat booking validates every requested seat before changing inventory. The current implementation is intentionally a local demo, but several domain and API edge cases should be made explicit and testable before extending the project.

The current code has these observable characteristics:

- `Show::new` accepts arbitrary rows, seat counts, and prices without validating the configuration.
- Booking totals use unchecked `u32` multiplication.
- The API stores all shows behind one async mutex, so unrelated show operations share one serialization point.
- `list_shows` iterates a `HashMap`, so response ordering is not guaranteed.
- Booking state and IDs are in-memory and reset on restart; this is an intentional demo limitation, not something this change should silently disguise.
- Existing domain tests cover the main all-or-nothing cases but not malformed show configuration, arithmetic boundaries, or broader API behavior.

## 2. Goals

1. Make invalid show configurations impossible to insert into the domain model through the supported construction path.
2. Ensure price calculation cannot silently overflow.
3. Preserve all-or-nothing booking semantics for every rejected request.
4. Make API responses deterministic where ordering is useful to clients and tests.
5. Keep HTTP concerns out of the booking-domain crate.
6. Add focused regression tests for each new invariant.
7. Keep the project explicitly a demo; improve correctness without implying production readiness.

## 3. Non-goals

- No payment processing, refunds, ticket issuance, customer accounts, authentication, or personal-data collection.
- No production deployment, public network binding, or claim of production readiness.
- No database migration or durable storage in this change.
- No changes to the protected website identity, original-project attribution, non-affiliation notice, or user-initiated `https://seats.movie/` link.
- No frontend redesign or unrelated SEO changes.

## 4. Proposed design

### 4.1 Validated show construction

Introduce a typed construction error and a fallible constructor (for example, `Show::try_new`). Validate at minimum:

- show ID is non-empty and within a documented byte-length limit;
- row list is non-empty;
- row labels are unique and valid for the seat-ID format;
- seats-per-row is greater than zero;
- generated seat IDs are unique and bounded by a documented maximum total seat count;
- configuration cannot create ambiguous seat identifiers.

Do not silently normalize invalid input. Keep the constructor contract documented and test every rejected condition. If compatibility requires retaining `Show::new`, decide explicitly whether it becomes a deprecated wrapper or is removed in a breaking change; do not leave two constructors with different safety guarantees.

### 4.2 Checked price calculation

Use checked arithmetic when calculating `price_inr × seat_count`. Represent overflow as a domain error, and ensure the API maps it to a stable structured client error without mutating inventory. Do not change the public money representation or add fractional currency in this scope.

### 4.3 Atomic booking behavior

Retain the current validate-then-mutate sequence. Add tests proving that each failure class leaves every requested seat available, including a request where an early seat is valid but a later seat is invalid or unavailable.

Only increment the booking sequence after a successful domain booking, preserving the current behavior. Keep booking ID generation and state mutation under the same critical section for this in-memory implementation.

### 4.4 Deterministic show listing

Sort show summaries by a documented stable key (show start time, then show ID) before returning them. Treat timestamps as strings only if the format is validated and lexicographically sortable; otherwise introduce a typed/validated timestamp representation or choose show ID as the initial deterministic key. Do not assume arbitrary timestamp strings sort chronologically.

### 4.5 API testability and lock scope

Extract router/state construction into a testable function so API tests can exercise handlers through an in-process router without binding a real port. Cover health, show listing, seat-map lookup, malformed JSON, missing show, invalid selection, successful booking, conflict, and no partial mutation.

Do not split locks or add per-show concurrency primitives unless a test or benchmark demonstrates the need. If lock granularity is changed later, prove that simultaneous requests for the same seat cannot both succeed and unrelated shows do not corrupt each other.

## 5. Error contract

Keep the existing JSON envelope:

```json
{
  "error": {
    "code": "stable_snake_case_code",
    "message": "Human-readable explanation."
  }
}
```

Add stable codes only for new, explicitly tested error cases. Avoid exposing internal implementation details in messages.

## 6. Implementation plan

1. Inspect crate manifests, existing tests, CI workflows, and public API behavior before changing signatures.
2. Add domain configuration validation and tests.
3. Add checked total-price calculation and atomicity tests.
4. Make show listing deterministic with tests.
5. Extract API router construction and add HTTP-level tests.
6. Update README/API documentation to describe the exact new validation and error behavior while preserving all demo and attribution disclaimers.
7. Run the repository-required checks:
   - `cargo fmt --all -- --check`
   - `cargo clippy --workspace --all-targets --all-features -- -D warnings`
   - `cargo test --workspace --all-features`
   - `cargo audit`
   - `node --check app.js`
   - `node --check contribute/tasks.js`
   - `node --test`
8. Record actual command output. Never report checks as passing unless they were executed successfully.

## 7. Acceptance criteria

- Invalid show configurations are rejected through the supported constructor.
- Price overflow returns a typed error and never reserves seats.
- Every rejected booking leaves inventory unchanged.
- Show-list output is deterministic.
- API behavior is covered by automated tests without requiring a listening TCP port.
- Existing browser simulation behavior and API-mode failure behavior remain unchanged.
- All required checks pass, or failures are documented with reproducible details.
- No protected website identity/attribution files are changed.
- The README continues to state that the API is an in-memory local demo and is not production-ready.

## 8. Risks and decisions for review

- **Constructor compatibility:** changing `Show::new` may affect downstream users. Review whether this is a semver-breaking API or whether a staged deprecation is preferable.
- **Seat-map limits:** choose a defensible maximum and document why; avoid arbitrary limits that break plausible small-cinema layouts.
- **Timestamp semantics:** current values are strings. Do not sort them as dates without validating the format and timezone semantics.
- **API test dependencies:** prefer the smallest test-only dependency set and follow the workspace's Rust-version policy.
- **Global mutex:** it is acceptable for a single-process demo unless measured contention or requirements justify a more complex design.

## 9. EGM review gate

This specification is not implementation approval.

A fresh-context Goldfish review must independently:
1. Restate the intended behavior and boundaries using only this document and referenced source files.
2. Challenge domain invariants, input bounds, arithmetic, compatibility, API error semantics, concurrency, and test coverage.
3. Identify missing file paths, signatures, migration details, and acceptance criteria.
4. Return a go/no-go implementation-readiness verdict with severity-ranked findings.

Resolve all blocking findings, then obtain maintainer approval before implementation. Do not claim that a Goldfish review occurred unless it was actually run by a fresh-context reviewer with access to this document and the referenced source files.
