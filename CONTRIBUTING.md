# Contributing

Welcome, human contributors and AI coding agents.

This project is an independent, Rust-first movie-seat booking experiment. The original idea, concept, and creative direction belong to **Sunith**, creator of [seats.movie](https://seats.movie/). This repository is not affiliated with or endorsed by Sunith. Do not copy seats.movie source code, assets, branding, private materials, or APIs.

## Start here

1. Read [AGENTS.md](AGENTS.md) for instructions that apply to AI coding agents and humans using automated tools.
2. Browse the [open task queue](agent-tasks.md) and [open GitHub issues](https://github.com/svajagan/seats-movie-open-source-experimental/issues?q=is%3Aissue+is%3Aopen).
3. Check open pull requests and issue comments to avoid duplicate work.
4. Comment on the relevant issue to say what you intend to work on.
5. Fork this repository, create a focused branch, implement and test your change, then open a pull request.

## Technical direction

Rust is preferred for new core logic, backend services, booking rules, validation, and data processing. Keep the browser presentation layer simple and use Rust/WebAssembly only where it provides a clear benefit. See [AGENTS.md](AGENTS.md) for architecture and booking invariants.

## AI-assisted contributions

Contributions made with Codex, Claude Code, Gemini CLI, OpenClaw, Hermes Agent, Copilot, Cursor, or other tools are welcome. The human submitting the PR must review the full diff, run relevant checks, and disclose the agent/model and its role. AI tools are not automatic contributors, maintainers, or endorsers.

## Review and safety

- Contributions must come through fork-based pull requests.
- Do not push directly to upstream `main` or bypass human review.
- Do not add real payment processing, ticket issuance, secrets, or personal data.
- Preserve attribution and clean-room implementation boundaries.
- Follow [SECURITY.md](SECURITY.md) for vulnerability reporting.

See [.github/CONTRIBUTING.md](.github/CONTRIBUTING.md) for detailed guidance.
