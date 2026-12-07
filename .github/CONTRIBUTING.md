# Contributing to Seats Movie

Thanks for considering a contribution. This is an independent, open-source movie-seat booking demo built around Rust, Axum and a browser-based seat map. Contributions are welcome from first-time contributors, Rust developers, frontend engineers, accessibility testers, documentation writers and people using AI coding assistants.

You do not need write access to the upstream repository to contribute.

## 1. Choose a task

- Browse [open issues](https://github.com/svajagan/seats-movie-open-source-experimental/issues) and [open pull requests](https://github.com/svajagan/seats-movie-open-source-experimental/pulls).
- Explore the [interactive contributor board](https://svajagan.github.io/seats-movie-open-source-experimental/contribute/) or the [task guide](../agent-tasks.md).
- Read [AGENTS.md](../AGENTS.md), [SECURITY.md](../SECURITY.md) and the [Code of Conduct](../CODE_OF_CONDUCT.md).
- Comment on the relevant issue with your proposed scope before starting substantial work. Check that another contributor has not already taken it.

Small contributions matter: a reproducible keyboard-accessibility report, a verified API example, a corrected setup step or a focused regression test can all be useful.

## 2. Create and submit a pull request

1. Fork `svajagan/seats-movie-open-source-experimental` on GitHub.
2. Create a descriptive branch in your fork.
3. Make one focused change and add or update tests where appropriate.
4. Run the relevant checks and review the complete diff.
5. Push your branch to your fork.
6. Open a pull request targeting the upstream `main` branch. Explain the problem, the change, and how you tested it.

Do not push directly to the upstream `main` branch. Maintainers review and merge pull requests; contributors do not need upstream write access.

## 3. Understand the architecture

**Rust owns the booking rules and authoritative server-side validation.** The workspace is organized as follows:

- `crates/booking-domain` — framework-independent booking rules, availability and validation.
- `crates/booking-api` — HTTP transport built with Axum.
- `index.html`, `styles.css`, `app.js` — browser presentation and interaction.
- `contribute/` — public contributor board and task briefs.

Development principles:

- Use stable, idiomatic Rust and prefer safe code.
- Keep domain logic independent of HTTP handlers.
- Validate every requested seat before mutating inventory; multi-seat bookings must be all-or-nothing.
- Treat server-side availability and prices as authoritative in API mode.
- Add tests for booking rules, invalid input and failure cases.
- Keep dependencies minimal and review their licenses, maintenance and security advisories.
- Use WebAssembly only when it provides a clear, measured benefit.

The current API is a local demonstration with in-memory state. It is not a production booking service. Do not expose it publicly, connect real customer data, process payments or issue real tickets.

## 4. Run the checks

For browser changes, use Node.js 22 or later. No npm installation is required for the repository's current checks.

```sh
node --check app.js
node --check contribute/tasks.js
node --test
```

For a local Chrome layout and interaction check, run:

```sh
node scripts/browser-smoke.mjs
```

For Rust changes, run these commands from the repository root:

```sh
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace --all-features
cargo audit
```

If a command cannot run in your environment, say so in the pull request. Do not report a check as passing unless it completed successfully.

## 5. Areas where help is useful

- **Rust domain:** booking invariants, seat validation, atomicity and tests.
- **Axum API:** request validation, consistent errors, integration tests and observability.
- **Frontend:** responsive layout, keyboard navigation and clear demo states.
- **Accessibility:** screen-reader announcements, focus behavior, contrast and reduced-motion support.
- **Documentation:** setup instructions, API examples and architecture explanations.
- **Design research:** persistence and expiring seat-hold proposals. Discuss designs before implementing infrastructure.

## 6. AI-assisted contributions

AI-assisted work is welcome. The human submitting the pull request is responsible for the result.

- Disclose the coding assistant and model used in the pull request description.
- Briefly describe what the tool helped generate or change.
- Review the complete diff; do not rely on an agent's summary.
- Run relevant tests and personally verify the behavior.
- Remove unnecessary, insecure, inaccessible or unlicensed generated material.
- Do not provide tools with secrets, personal data, private customer information or proprietary materials.

AI tools are assistants, not maintainers or endorsers. Credit the human GitHub account submitting the contribution and be transparent about AI assistance.

## 7. Attribution and clean-room rule

The original idea and concept are attributed to **Sunith**, creator of [seats.movie](https://seats.movie/). This repository is an independent implementation and is not the official seats.movie project or affiliated with or endorsed by Sunith.

Do not copy or request seats.movie source code, images, branding, private assets or APIs. Use original work or assets with compatible licenses. Preserve the attribution and independent-project notice in public documentation.

## Before you submit

- [ ] The change is focused and linked to an issue or clear problem.
- [ ] Relevant checks have run, and their results are reported accurately.
- [ ] Tests cover new or changed behavior where appropriate.
- [ ] The complete diff has been reviewed for security, licensing and accessibility.
- [ ] Documentation reflects any behavior change.
- [ ] AI assistance is disclosed, if used.
- [ ] No secrets, personal data or real customer/payment data are included.
