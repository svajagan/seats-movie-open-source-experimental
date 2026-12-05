# Contributing

Thank you for helping with this independent movie-seat booking experiment.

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

## Ways to contribute

- Fix bugs or improve responsive layouts.
- Improve keyboard navigation, screen-reader support, and accessibility.
- Add tests and improve maintainability.
- Improve documentation and developer experience.
- Suggest small, focused product improvements.

## AI-assisted pull requests

AI-assisted contributions are welcome. Please:

1. Disclose the coding assistant and model used in the pull request description.
2. Explain what the tool generated or changed.
3. Review the complete diff yourself and test the result.
4. Follow the Rust-first preference for new core logic and services.
5. Remove generated code that is unnecessary, insecure, inaccessible, or inconsistent.
6. Do not include secrets, personal data, or proprietary materials.

AI tools are not automatically GitHub contributors. Credit the human account that submits the change and mention AI assistance transparently.

## Clean-room rule

Do not copy or request copies of seats.movie source code, images, branding, private assets, or APIs. Build original implementation code and use original or properly licensed assets only.

## Before submitting

- Keep changes focused.
- Run the applicable CI checks.
- For Rust changes, run cargo fmt --all -- --check, cargo clippy --workspace --all-targets --all-features -- -D warnings, and cargo test --workspace --all-features.
- Test the interface in a browser at desktop and mobile widths.
- Check that seat selection, totals, and demo confirmation still work.
- Update documentation when behavior changes.
