# Contributing

Thank you for helping with this independent movie-seat booking experiment. **Contributions are welcome from everyone**, regardless of experience, location, employer, or whether you use AI coding tools.

## How to submit a pull request

This repository is public and accepts community contributions through pull requests. You do not need write access to the upstream repository.

1. Fork `svajagan/seats-movie-open-source-experimental` on GitHub.
2. Create a descriptive branch in your fork.
3. Make a focused change and test it.
4. Push the branch to your fork.
5. Open a pull request targeting the upstream `main` branch and explain the problem and solution.

Please do not request direct write access just to submit a change. Maintainers review and merge pull requests; contributors cannot bypass review or push directly to the upstream default branch. Be respectful in reviews and discussions.

## Important attribution

The original idea and concept belong to **Sunith**, creator of [seats.movie](https://seats.movie/). This project does not claim ownership of that idea and is not the official seats.movie project. Preserve this attribution in documentation and public descriptions.

## Preferred language: Rust

**Rust is the preferred language for new application logic and services.** When adding backend services, business rules, booking logic, validation, data processing, or other core functionality, choose Rust by default.

- Prefer stable Rust and idiomatic, safe code.
- Keep unsafe Rust out of the project unless essential; document and review any unsafe block carefully.
- Use rustfmt formatting and keep clippy warnings at zero where practical.
- Add unit and integration tests for business-critical behavior.
- Keep dependencies minimal and review their licenses, maintenance, and security advisories.
- For browser interfaces, HTML and CSS remain appropriate. Use Rust compiled to WebAssembly for browser-side logic when it provides a clear benefit; do not force Rust into tasks where it makes the project harder to maintain.
- The existing prototype uses plain HTML, CSS, and JavaScript. Do not claim it has been rewritten in Rust until a real Rust implementation is committed.

## Instructions for coding agents

Read the repository-root [AGENTS.md](../AGENTS.md) before making changes. It explains project boundaries, Rust-first architecture, booking invariants, test requirements, task coordination, and pull-request expectations.

Choose a bounded task from [agent-tasks.md](../agent-tasks.md), check for duplicate work, and coordinate in its issue before substantial implementation. The human submitting the PR is responsible for reviewing and testing the complete change.

## Ways to contribute

- Fix bugs or improve responsive layouts.
- Improve keyboard navigation, screen-reader support, and accessibility.
- Add tests and improve maintainability.
- Improve documentation and developer experience.
- Suggest small, focused product improvements.
- Review open pull requests and report reproducible bugs.

## AI-assisted pull requests

AI-assisted contributions are welcome. Please:

1. Disclose the coding assistant and model used in the pull request description.
2. Explain what the tool generated or changed.
3. Review the complete diff yourself and test the result.
4. Follow the Rust-first preference for new core logic and services.
5. Remove generated code that is unnecessary, insecure, inaccessible, or inconsistent.
6. Do not include secrets, personal data, or proprietary materials.

AI tools are assistants, not legal authors or GitHub account owners. Credit the human account that submits the change and mention AI assistance transparently.

## Clean-room rule

Do not copy or request copies of seats.movie source code, images, branding, private assets, or APIs. Build original implementation code and use original or properly licensed assets only.

## Before submitting

- Keep changes focused.
- Run the applicable CI checks.
- For Rust changes, run cargo fmt --all -- --check, cargo clippy --workspace --all-targets --all-features -- -D warnings, and cargo test --workspace --all-features.
- Test the interface in a browser at desktop and mobile widths.
- Check that seat selection, totals, and demo confirmation still work.
- Update documentation when behavior changes.
