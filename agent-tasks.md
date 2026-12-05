# Open Task Queue for Human and AI Contributors

This is a starting queue of bounded tasks for contributors and coding agents. It is not a promise that every task is approved for immediate merge. Check open issues and recent pull requests first, then propose or claim a task in its GitHub issue.

**How to participate:** fork the repository, create a branch, implement one focused task, run the relevant checks, and open a pull request. Do not push directly to upstream `main`.

## Priority 0 — correctness and foundations

### [TASK-001: Expand booking-domain edge-case tests](https://github.com/svajagan/seats-movie-open-source-experimental/issues/8)
- **Area:** Rust / domain / tests
- **Goal:** Add tests for boundary conditions and ensure failed booking requests never mutate seat inventory.
- **Acceptance:** Tests cover empty, duplicate, unknown, unavailable, and mixed valid/invalid seat selections; failed requests leave all seat states unchanged.
- **Suggested path:** `crates/booking-domain/src/lib.rs`

### [TASK-002: Add API integration tests](https://github.com/svajagan/seats-movie-open-source-experimental/issues/9)
- **Area:** Rust / API / tests
- **Goal:** Exercise health, show listing, seat-map retrieval, booking creation, and error responses through the Axum router.
- **Acceptance:** Tests verify status codes and JSON shapes, including invalid and unavailable seat requests; tests do not depend on external services.
- **Suggested path:** `crates/booking-api/src/main.rs` and API test modules.

### [TASK-003: Document current API contract](https://github.com/svajagan/seats-movie-open-source-experimental/issues/10)
- **Area:** Documentation
- **Goal:** Document each current endpoint, request/response examples, error behavior, and the in-memory demo limitation.
- **Acceptance:** Examples match the implementation and clearly state that data resets when the process restarts.

## Priority 1 — usability and developer experience

### [TASK-004: Add reproducible local development instructions](https://github.com/svajagan/seats-movie-open-source-experimental/issues/11)
- **Area:** Rust / documentation
- **Goal:** Document Rust toolchain requirements, run commands, test commands, and troubleshooting.
- **Acceptance:** A new contributor can run the API and test the workspace using only documented steps.

### [TASK-005: Improve browser accessibility](https://github.com/svajagan/seats-movie-open-source-experimental/issues/12)
- **Area:** Frontend / accessibility
- **Goal:** Audit the existing demo for keyboard operation, focus visibility, semantic labels, and screen-reader announcements.
- **Acceptance:** Seat selection and booking demo can be completed without a mouse; labels and state are announced meaningfully; no unrelated visual redesign.

### [TASK-006: Add frontend interaction tests](https://github.com/svajagan/seats-movie-open-source-experimental/issues/13)
- **Area:** Frontend / tests
- **Goal:** Add lightweight automated tests for seat selection, price totals, and demo booking confirmation.
- **Acceptance:** Tests run in CI, are deterministic, and do not require paid services or real user data.

### [TASK-007: Add API integration tests for validation and error payloads](https://github.com/svajagan/seats-movie-open-source-experimental/issues/14)
- **Area:** Rust / API / tests
- **Goal:** Add regression tests for the bounded request validation and structured error responses implemented in the Rust API.
- **Acceptance:** Tests cover malformed JSON, oversized bodies, invalid show IDs, too many or oversized seat IDs, empty selections, duplicate seats, unknown seats, and unavailable seats; assert status codes and stable JSON error codes. Tests run without external services.

## Priority 2 — future design proposals (issue first)

### [TASK-008: Propose persistent storage architecture](https://github.com/svajagan/seats-movie-open-source-experimental/issues/15)
- **Area:** Architecture / Rust
- **Goal:** Write a short design proposal comparing suitable storage options for shows, seat inventory, and bookings.
- **Acceptance:** Discuss transactions, concurrent seat holds, expiration, migrations, operational complexity, and tests. **Do not implement a database until maintainers approve the design.**

### [TASK-009: Propose booking concurrency and seat-hold model](https://github.com/svajagan/seats-movie-open-source-experimental/issues/16)
- **Area:** Architecture / domain
- **Goal:** Describe how concurrent requests, temporary holds, expiration, and booking confirmation should work.
- **Acceptance:** Include state transitions, race-condition scenarios, and test cases. No payment integration.

### [TASK-010: Security and threat-model review](https://github.com/svajagan/seats-movie-open-source-experimental/issues/17)
- **Area:** Security
- **Goal:** Review the demo API and propose mitigations for input abuse, denial of service, data exposure, and unsafe deployment assumptions.
- **Acceptance:** Findings are actionable and reproducible; report sensitive vulnerabilities privately as described in `SECURITY.md`.

## Claiming and adding tasks

The tasks above are mirrored as individual [open GitHub issues](https://github.com/svajagan/seats-movie-open-source-experimental/issues?q=is%3Aissue+is%3Aopen). Use the issue thread to announce your intended work and coordinate with other contributors.

- Check open issues and pull requests before starting.
- Comment on the corresponding issue with the task ID and your intended scope.
- If no issue exists, open one using the **Agent task proposal** template.
- Keep one PR focused on one task.
- If the task needs a product decision, stop and ask instead of guessing.

## Not currently in scope

- Copying seats.movie code, assets, branding, private materials, or APIs.
- Real payments, live ticket issuance, or claims of production readiness.
- Collecting real customer personal data.
- Direct pushes to upstream `main` or bypassing human review.
