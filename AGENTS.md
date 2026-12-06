# Contributor and agent instructions

Build an independent, Rust-first movie and event seat-booking engine. The original concept belongs to **Sunith**, creator of [seats.movie](https://seats.movie/); preserve attribution. This project is not affiliated with or endorsed by Sunith. Never copy seats.movie code, assets, branding, private materials, or APIs. The MIT license covers only original code in this repository.

## Architecture
- `crates/booking-domain`: framework-independent booking rules and invariants.
- `crates/booking-api`: Axum HTTP transport; keep handlers thin.
- `index.html`, `styles.css`, `app.js`: browser client. Pages runs an explicit browser simulation. Only API mode calls same-origin `/api`. Never silently substitute simulated inventory after an API failure.
- `contribute/` and [agent-tasks.md](agent-tasks.md) map contributors to GitHub issues. Check issue status before working.
- Use stable, idiomatic Rust for core logic. Keep unsafe code out unless essential and justified; keep dependencies minimal.

## Booking invariants
- Validate the entire seat selection before changing inventory.
- Reject empty, duplicate, unknown, and unavailable seats.
- A failed multi-seat booking must not partially reserve seats.
- Server-side inventory and prices are authoritative.
- Current API state is in-memory, local-demo only. No authentication, durable storage, rate limiting, payment, or ticket issuance. Never claim production readiness or expose it publicly.

## Workflow
1. Read this file, `README.md`, `SECURITY.md`, and [.github/CONTRIBUTING.md](.github/CONTRIBUTING.md).
2. Check open issues and PRs; coordinate in the issue before substantial work.
3. Use a focused branch in your fork. Never push directly to upstream `main`.
4. Add tests for behavior changes; update docs when behavior changes.
5. Human submitters must review the full diff, validate licensing/security, run checks, and disclose AI agent/model use.

## Required Rust checks
```sh
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace --all-features
cargo audit
```

For browser changes, run `node --check app.js`, `node --check contribute/tasks.js` and `node --test` with Node.js 22+, test keyboard operation and responsive layouts, and inspect the browser console. Do not claim checks passed unless they ran successfully.

## Protected website identity and outbound link
- The Pages site must clearly identify itself as an independent, unofficial demo.
- Preserve the visible, user-initiated link to the original website at `https://seats.movie/` and its honest label. Do not replace it with an automatic redirect, tracking redirect, affiliate link, or a different destination.
- Do not remove or weaken the non-affiliation notice or Sunith attribution.
- Changes to `index.html`, the website identity notice, or this outbound link require explicit review from `@svajagan` under `.github/CODEOWNERS`. Do not modify these protected files to bypass review.

## Scope and safety
Do not add real payments, real ticket issuance, personal data collection, secrets, or production deployment features without maintainer-approved design. Treat generated code as untrusted. Use least-privilege credentials and human review before merging or deploying.
