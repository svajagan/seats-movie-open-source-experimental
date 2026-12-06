# Contributing

Thank you for helping with this independent movie-seat booking experiment. **Contributions are welcome from everyone**, regardless of experience, location, employer, or whether you use AI coding tools.

## Find your first task

Read [AGENTS.md](../AGENTS.md), [SECURITY.md](../SECURITY.md) and the [code of conduct](../CODE_OF_CONDUCT.md). Use the [task guide](../agent-tasks.md) or the [filterable board](https://svajagan.github.io/seats-movie-open-source-experimental/contribute/). Check for overlapping pull requests and comment on the issue with your plan. A keyboard test report, verified setup correction or clearer example is a welcome contribution.

## How to submit a pull request

This repository is public and accepts community contributions through pull requests. You do not need write access to the upstream repository.

1. Fork `svajagan/seats-movie-open-source-experimental` on GitHub.
2. Create a descriptive branch in your fork.
3. Make a focused change and test it.
4. Push the branch to your fork.
5. Open a pull request targeting the upstream `main` branch and explain the problem and solution.

Please do not request direct write access just to submit a change. Maintainers review and merge pull requests; contributors cannot bypass review or push directly to the upstream default branch.

## Important attribution

The original idea and concept belong to **Sunith**, creator of [seats.movie](https://seats.movie/). This project does not claim ownership of that idea and is not the official seats.movie project. Preserve this attribution in documentation and public descriptions.

## Rust-first development

**Rust is the foundation for core application logic and backend services.** The workspace contains:

- `crates/booking-domain` — framework-independent booking rules and validation.
- `crates/booking-api` — HTTP API built with Axum.
- Browser presentation may use HTML, CSS, and JavaScript. Keep business rules and authoritative booking validation in Rust.

Development standards:

- Prefer stable Rust and idiomatic, safe code.
- Keep unsafe Rust out unless essential; document and review any unsafe block carefully.
- Keep domain logic independent of HTTP frameworks.
- Validate all requested seats before mutating inventory; multi-seat bookings must be all-or-nothing.
- Add unit and integration tests for business-critical behavior.
- Keep dependencies minimal and review their licenses, maintenance, and security advisories.
- Use Rust compiled to WebAssembly only where it provides a clear benefit.

## Local checks

For the browser, follow the [local setup instructions](../README.md#run-locally). Use Node.js 22+ to run these checks without installing dependencies.

```sh
node --check app.js
node --check contribute/tasks.js
node --test
```

For the Rust workspace, run these commands from the repository root.

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace --all-features
cargo audit
```

For the API, run `cargo run -p booking-api`. The current server uses in-memory demo data and is not production-ready.

## Ways to contribute

- Improve booking-domain rules and test coverage.
- Propose storage or seat-hold designs for review before implementation.
- Improve API validation, error responses, and observability.
- Improve responsive layouts and accessibility.
- Improve documentation and developer experience.
- Review pull requests and report reproducible bugs.

## AI-assisted pull requests

AI-assisted contributions are welcome. Please:

1. Disclose the coding assistant and model used in the pull request description.
2. Explain what the tool generated or changed.
3. Review the complete diff yourself and test the result.
4. Follow the Rust-first architecture for core logic and services.
5. Remove generated code that is unnecessary, insecure, inaccessible, or inconsistent.
6. Do not include secrets, personal data, or proprietary materials.

AI tools are assistants, not legal authors or GitHub account owners. Credit the human account that submits the change and mention AI assistance transparently.

## Clean-room rule

Do not copy or request copies of seats.movie source code, images, branding, private assets, or APIs. Build an original implementation and use original or properly licensed assets only.

## Before submitting

- Keep changes focused.
- Run the applicable CI checks.
- Test the API and domain rules.
- Test the interface at desktop and mobile widths.
- Check that seat selection, totals, and demo confirmation still work.
- Update documentation when behavior changes.
