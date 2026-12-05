# Seats Movie — open-source seat-booking engine

**An open-source, Rust-first movie and event seat-booking engine** focused on correct seat selection, atomic bookings, and concurrency-safe inventory updates.

[**Try the independent demo**](https://svajagan.github.io/seats-movie-open-source-experimental/) · [**Visit the original seats.movie website**](https://seats.movie/) · [Source code](https://github.com/svajagan/seats-movie-open-source-experimental) · [Issues](https://github.com/svajagan/seats-movie-open-source-experimental/issues)

![Seats Movie booking interface preview](assets/seats-demo.svg)

> The preview is the browser interface. The GitHub Pages deployment hosts the static frontend; the Rust API must be deployed separately and connected through a same-origin reverse proxy before live booking requests are available.

## Important distinction

This is an independent open-source engineering demo, **not the official seats.movie website or product**. It is not affiliated with or endorsed by Sunith or seats.movie. The demo includes a prominent link to [visit the original seats.movie website](https://seats.movie/). That destination is intentionally a normal external link; visitors are not redirected automatically.

## What it is

Seats Movie is an independent open-source implementation exploring the backend and browser foundations for movie and event seat booking. The Rust domain validates complete seat selections before mutating inventory, preventing partial reservations within a booking operation. The API serializes booking mutations within one process.

**Original idea attribution:** The original idea, concept, and creative direction belong to **Sunith**, creator of [seats.movie](https://seats.movie/). This repository is an independent implementation, not the official seats.movie project and not affiliated with or endorsed by Sunith. It does not copy seats.movie source code, assets, branding, private materials, or APIs. The MIT license applies only to independently authored code in this repository.

## Current architecture and status

- `crates/booking-domain` — framework-independent Rust booking rules, seat validation, availability, and price calculation.
- `crates/booking-api` — Axum API for demo shows, seat maps, and booking creation.
- `index.html`, `styles.css`, `app.js` — browser interface, configured to call the Rust API at the same origin.

The API currently uses in-memory demo data and binds to `127.0.0.1:3000`. Its inventory resets on restart. It has no authentication, authorization, durable storage, rate limiting, production TLS configuration, payment processing, or real ticket issuance. It is not production-ready and must not be exposed publicly or used with personal/payment data.

The browser can use the API when served from an origin that routes `/api` to the Rust service. GitHub Pages is static hosting and does not run Rust; use a reverse proxy or separate API deployment with an explicitly configured, secure integration before enabling public bookings.

## Run locally

Install stable Rust with [rustup](https://rustup.rs/), then:

```sh
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace --all-features
cargo run -p booking-api
```

The API listens on `http://127.0.0.1:3000`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/shows` | List demo shows |
| GET | `/api/shows/{show_id}/seats` | Read seat availability |
| POST | `/api/bookings` | Create a demo booking |

Example request:

```json
{"show_id":"show-001","seats":["A1","A2"]}
```

The API limits request bodies to 16 KiB and bookings to eight seats. Invalid requests return structured JSON errors; unavailable seats return HTTP 409. Booking updates are serialized within this one process. There is no public endpoint to list all bookings.

## Engineering principles

- Rust owns booking rules and server-side validation.
- Keep domain logic independent of HTTP frameworks.
- Validate every requested seat before mutating inventory.
- A multi-seat booking is all-or-nothing.
- The server is authoritative for seat availability and totals.
- Production use requires durable transactions, expiring seat holds, authentication, authorization, rate limiting, observability, and a reviewed deployment threat model.
- No payment processing or real ticket issuance is in scope for the demo.

## Contributing

First-time contributors, Rust developers, frontend engineers, accessibility specialists, security researchers, documentation writers, and AI-assisted contributors are welcome.

Start with [AGENTS.md](AGENTS.md) and [.github/CONTRIBUTING.md](.github/CONTRIBUTING.md). Choose an open issue, check for existing work, fork the repository, and submit a focused pull request. Do not push directly to upstream `main`.

AI tools such as Claude Code, Codex, Gemini CLI, Copilot, Cursor, OpenCode, Cline, OpenHands, and others may assist. The human submitting a PR must review the complete diff, run checks, and disclose the agent/model used. AI tools are not automatic contributors, maintainers, or endorsers.

## CI and security

Pull requests and pushes to `main` run Rust formatting, Clippy, tests and dependency audit; JavaScript/static checks; Gitleaks secret scanning; and CodeQL for JavaScript and GitHub Actions. See [SECURITY.md](SECURITY.md) for reporting guidance and the current demo's security boundaries.

## License

Original code in this repository is released under the MIT License. This does not grant rights to seats.movie, Sunith's original idea or work, third-party names, trademarks, or materials.
