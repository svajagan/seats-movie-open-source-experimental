# Seats Movie — Open Source Experiment

An independent technical experiment exploring a movie-seat booking interface.

## Original idea and ownership

**The original idea, concept, and creative direction belong to Sunith, the creator of [seats.movie](https://seats.movie/).** This repository acknowledges Sunith as the originator and does not claim ownership of his idea or original work.

This repository is a separate, independently written experiment. It is not the official seats.movie project and is not affiliated with or endorsed by Sunith. It does not copy seats.movie's source code, assets, branding, private materials, or APIs. All movie titles, showtimes, seats, and prices currently supplied by the demo are illustrative.

The MIT license applies only to independently authored code in this repository; it does not license Sunith's idea, seats.movie, or third-party materials.

## Rust-first architecture

Rust is the foundation for core application logic and backend services from the beginning. The browser presentation currently remains HTML, CSS, and JavaScript; booking rules and validation are implemented in Rust.

### Workspace

- `crates/booking-domain` — framework-independent booking rules, seat validation, availability state, and price calculation.
- `crates/booking-api` — Axum HTTP API for demo shows, seat availability, and booking creation.
- `index.html`, `styles.css`, `app.js` — browser prototype. It is not yet connected to the Rust API.

The API currently uses in-memory demo data. Seat availability resets when the server restarts. It is a local development demo only: it binds to loopback, has no authentication, authorization, durable storage, rate limiting, TLS termination, payment processing, or real ticket issuance. Do not expose it to the public internet or use it with personal or payment data.

## Run the Rust API

Install stable Rust using [rustup](https://rustup.rs/), then run:

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace --all-features
cargo run -p booking-api
```

The API listens on `http://127.0.0.1:3000` and binds to loopback only by default.

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/shows` | List demo shows |
| GET | `/api/shows/{show_id}/seats` | Read seat availability |
| GET | `/api/bookings` | List in-memory demo bookings |
| POST | `/api/bookings` | Create a demo booking |

Example booking request:

```json
{
  "show_id": "show-001",
  "seats": ["A1", "A2"]
}
```

A successful request returns a demo booking with the total price. Invalid selections return HTTP 400; seats already booked return HTTP 409. Booking operations are serialized through a shared in-memory store, preventing two requests from booking the same seat within this single server process. The API limits request bodies to 16 KiB, caps demo selections at eight seats, and returns structured JSON errors. It intentionally does not expose an endpoint for listing all bookings.

## Booking-engine principles

- Rust owns booking rules and validation.
- Keep domain logic independent of HTTP frameworks.
- Validate every requested seat before mutating inventory.
- Booking a group of seats is all-or-nothing.
- The server, not the browser, is authoritative for seat availability.
- Add durable database transactions and expiring seat holds before production use.
- Do not introduce payment processing until persistence and concurrency behavior are proven.

## Current browser demo

- Responsive movie-showtime interface
- Interactive seat selection and live price calculation
- Demo-only booking confirmation
- No payment processing or real ticket issuance

The browser prototype currently runs independently. Connecting it to the Rust API is the next integration task.

## Open-source community

Everyone is welcome to contribute — experienced maintainers, first-time contributors, students, designers, accessibility specialists, security researchers, documentation writers, and people experimenting with AI coding agents.

The original concept belongs to Sunith. This is an independent implementation. Contributors must not copy seats.movie source code, assets, branding, private materials, or APIs. See [contribution guidelines](.github/CONTRIBUTING.md).

AI-assisted pull requests must be reviewed and tested by the human submitting them. Disclose the tool/model and how it was used in the PR description. See [AI contributors and tools](AI_CONTRIBUTORS.md).

## Automated development workflow

Pull requests and pushes to `main` run:

- JavaScript syntax and repository checks
- Gitleaks secret scanning
- CodeQL static analysis
- Rust formatting, Clippy, tests, and cargo-audit dependency checks
- Dependabot updates for GitHub Actions

Automated checks are not a substitute for human review.

## Deploy the browser demo

GitHub Pages publishes the static browser prototype from the repository root. The Rust API is a separate server process and is **not** hosted by GitHub Pages. Deploy it to a Rust-capable hosting environment after choosing a production database and hosting architecture.

In repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

## License

Original code in this repository is released under the MIT License. This license does not grant rights to seats.movie, Sunith's original idea or work, third-party names, trademarks, or materials.
