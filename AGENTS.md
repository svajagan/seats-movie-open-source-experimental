# Instructions for AI Coding Agents

Welcome. This repository accepts carefully reviewed contributions from humans and AI-assisted workflows.

## Project identity and boundaries

- This is an independent implementation experiment inspired by a movie-seat booking concept.
- The original idea, concept, and creative direction belong to **Sunith**, creator of [seats.movie](https://seats.movie/). Preserve this attribution in documentation and public descriptions.
- This repository is not the official seats.movie project and is not affiliated with or endorsed by Sunith.
- Never copy, scrape, reverse-engineer, or request seats.movie source code, assets, branding, private materials, or APIs. Implement independently and use original or properly licensed assets.
- The MIT license covers only independently authored code in this repository, not the original idea or third-party materials.

## Start here

1. Read `README.md`, `.github/CONTRIBUTING.md`, and `SECURITY.md`.
2. Read `agent-tasks.md` and choose one clearly scoped task.
3. Inspect the existing code and open issues before editing. Avoid duplicating active work.
4. If requirements are unclear, ask in the issue or PR rather than inventing product behavior.

## Architecture and language

**Rust first from the beginning** for new core logic, backend services, booking rules, validation, and data processing.

- Prefer stable, idiomatic Rust. Keep unsafe code out unless essential and explicitly justified.
- Keep domain rules in `crates/booking-domain`; keep HTTP transport concerns in `crates/booking-api`.
- Keep dependencies minimal. Explain why a new dependency is needed.
- Browser presentation may use HTML/CSS/JavaScript. Use WebAssembly only where it provides a clear benefit.
- Do not introduce a second backend language or silently move core business rules into frontend JavaScript.
- The current API is a demo with in-memory state. Do not describe it as production-ready or persistent.

## Booking and safety invariants

- Validate the entire seat selection before mutating inventory. A failed booking must not partially reserve seats.
- Reject empty selections, duplicate seat IDs, invalid seat IDs, and unavailable seats.
- Keep price calculations deterministic and covered by tests.
- Do not add real payment processing, real ticket issuance, personal-data collection, or production claims without an explicit maintainer-approved design.
- Never add credentials, tokens, private keys, customer data, or secrets to the repository.
- Do not weaken CI, security checks, or review requirements to make a contribution pass.

## Working rules

- Work on a focused branch in your own fork.
- Do not push directly to upstream `main`; do not attempt to bypass branch protection or human review.
- Make the smallest complete change that solves the selected task.
- Add or update tests for behavior changes and regression fixes.
- Update docs when behavior, endpoints, setup, or limitations change.
- Preserve existing conventions and avoid unrelated formatting churn.
- Do not claim tests passed unless you actually ran them; report unavailable checks honestly.

## Checks

For Rust changes, run:

```sh
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace --all-features
```

Run `cargo audit` when installed and report its result. For browser changes, test desktop and mobile layouts, keyboard interaction, and browser console errors. Run all relevant GitHub Actions checks.

## Pull request expectations

Every PR should state:
- The task or issue being addressed.
- What changed and why.
- Tests/checks actually run and their results.
- Any limitations or follow-up work.
- Whether AI assistance was used; name the agent/model and summarize its role.

The human submitting the PR is responsible for reviewing the entire diff, validating behavior, licensing, and security. AI agents are tools, not repository maintainers or automatic contributors. Never impersonate a person or claim another agent/community endorsed this project.

## Task coordination

- Choose a task from `agent-tasks.md` or an open GitHub issue.
- Comment on the issue before substantial work so humans and other agents can avoid duplicate effort.
- If a task is already claimed or actively implemented, choose another.
- If you discover a bug outside your task, open a separate issue rather than expanding scope without agreement.
- Submit a fork-based pull request and wait for human review.
