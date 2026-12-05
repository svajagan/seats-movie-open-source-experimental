# Seats Movie — Open Source Experiment

An independent, Rust-first technical experiment exploring a movie-seat booking interface.

## Original idea and attribution

**The original idea, concept, and creative direction belong to Sunith, creator of [seats.movie](https://seats.movie/).** This repository acknowledges that origin and does not claim ownership of the original idea or Sunith's work.

This is a separate, independently written experiment. It is not the official seats.movie project and is not affiliated with or endorsed by Sunith. Do not copy seats.movie source code, assets, branding, private materials, or APIs. All movie titles, showtimes, seats, and prices in this repository are illustrative demo data.

The MIT license applies only to independently authored code contributed to this repository. It does not license Sunith's idea, seats.movie, or third-party materials.

## Rust-first architecture

Rust is the foundation for core application logic and backend services from the beginning.

- `crates/booking-domain` — framework-independent booking rules, seat validation, availability state, and price calculation.
- `crates/booking-api` — Axum HTTP API for demo shows, seat availability, and booking creation.
- `index.html`, `styles.css`, `app.js` — browser prototype. It is not yet connected to the Rust API.

The API currently uses in-memory demo data. Seat availability resets when the server restarts. It is a local development demo only: it binds to loopback, has no authentication, authorization, durable storage, rate limiting, production TLS configuration, payment processing, or real ticket issuance. Do not expose it to the public internet or use it with personal or payment data.

## Run locally

Open `index.html` in a browser to try the static browser demo. No build step is required for that part.

To run the Rust API, install stable Rust using [rustup](https://rustup.rs/), then run:

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace --all-features
cargo run -p booking-api
```

The API listens on `http://127.0.0.1:3000` and binds to loopback only by default.

### Demo API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/shows` | List demo shows |
| GET | `/api/shows/{show_id}/seats` | Read seat availability |
| POST | `/api/bookings` | Create a demo booking |

Example booking request:

```json
{
  "show_id": "show-001",
  "seats": ["A1", "A2"]
}
```

A successful request returns a demo booking and server-calculated total. Invalid selections return HTTP 400; unavailable seats return HTTP 409. Error responses use a JSON `error` object with a stable code and human-readable message. The API limits request bodies to 16 KiB and demo selections to eight seats. Booking operations are serialized within this one server process. There is deliberately no public endpoint to list all bookings.

These controls are appropriate only for a local demo. They are not a production security boundary.

## Booking-engine principles

- Rust owns booking rules and validation.
- Keep domain logic independent of HTTP frameworks.
- Validate every requested seat before mutating inventory.
- A multi-seat booking must be all-or-nothing.
- The server, not the browser, is authoritative for seat availability.
- Add durable database transactions and expiring seat holds before production use.
- Do not introduce payment processing until persistence, concurrency, and security designs are reviewed.

## Contributing

Everyone is welcome — first-time contributors, experienced maintainers, students, designers, accessibility specialists, security researchers, documentation writers, and people using AI coding tools.

Start with [AGENTS.md](AGENTS.md) for repository instructions, then read the [root contributor guide](CONTRIBUTING.md) and the [detailed contribution guidelines](.github/CONTRIBUTING.md). Browse the [agent task queue](agent-tasks.md) and [open GitHub issues](https://github.com/svajagan/seats-movie-open-source-experimental/issues?q=is%3Aissue+is%3Aopen), and check existing pull requests before starting work.

Contributions must use fork-based pull requests. The human submitting a change must review the complete diff, run relevant checks, and disclose any AI assistance. Maintainers review changes before merging; no AI tool or community receives automatic collaborator access or merge permission.

### AI coding tools

Contributors using Claude Code, Codex, Google Antigravity, Gemini CLI, GitHub Copilot, Cursor, Windsurf, OpenCode, Cline, Roo Code, Continue, OpenHands, Goose, Aider, Devin, Jules, and other compatible agents are welcome. See [AI contributors and tools](AI_CONTRIBUTORS.md) for the broader list and the safe fork-based contribution process.

These listings are invitations to their users, not claims of contribution, review, endorsement, or affiliation. AI-generated code is untrusted until a human has reviewed and tested it.

## Automated checks

Pull requests and pushes to `main` run:

- JavaScript syntax and repository checks
- Gitleaks secret scanning
- CodeQL analysis for JavaScript and GitHub Actions workflows
- Rust formatting, Clippy, tests, and dependency-audit checks when a Cargo workspace is present
- Dependabot updates for Rust dependencies and GitHub Actions

Automated checks are not a substitute for human review. See [SECURITY.md](SECURITY.md) for the project's security boundaries and reporting guidance.

## GitHub Pages

GitHub Pages publishes the static browser prototype from the repository root. It does **not** host the Rust API. The API requires a separate Rust-capable hosting environment and a production architecture review before deployment.

In repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

## License

Original code in this repository is released under the MIT License. This license does not grant rights to seats.movie, Sunith's original idea or work, third-party names, trademarks, or materials.
