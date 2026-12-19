# Seats Movie — open-source cinema seat booking demo in Rust

Explore an interactive **48-seat cinema map**, compare sample showtimes, and find adjacent seats. This repository is an independent, educational movie-seat booking project: the browser demo runs without a backend, while a separate **Rust + Axum API** demonstrates server-side availability checks and all-or-nothing bookings.

[**Open the live demo**](https://svajagan.github.io/seats-movie-open-source-experimental/) · [**How the seat map works**](https://svajagan.github.io/seats-movie-open-source-experimental/guides/cinema-seat-map/) · [**Rust/Axum API guide**](https://svajagan.github.io/seats-movie-open-source-experimental/guides/rust-axum-booking-api/) · [**Contribute**](https://svajagan.github.io/seats-movie-open-source-experimental/contribute/) · [**Browse issues**](https://github.com/svajagan/seats-movie-open-source-experimental/issues)

![Seats Movie interactive cinema seat map](assets/seats-demo.png)

> **Project status:** This is a learning and engineering demo, not a live cinema ticketing service. It does not connect to real cinema inventory, process payments, or issue tickets.

## What you can explore

- **Interactive cinema seat map:** browse a 48-seat layout with six rows and eight seats per row.
- **Adjacent-seat finder:** explore seat selection for people who want to sit together.
- **Sample showtimes:** compare fictional showtimes and demo prices.
- **Keyboard interaction:** navigate and select seats without relying only on a pointer.
- **Rust booking domain:** validate a complete seat selection before changing availability.
- **Axum HTTP API:** inspect show, seat-availability and demo-booking endpoints.
- **Contributor workflow:** find scoped tasks for Rust, frontend, accessibility and documentation.

Read the [cinema seat map guide](https://svajagan.github.io/seats-movie-open-source-experimental/guides/cinema-seat-map/) for the layout and interaction details.

## Browser demo and Rust API

The project has two distinct modes:

| Mode | What it does | State |
|---|---|---|
| Browser simulation | Runs the interactive seat-map experience without a backend | Sample selections live in the current browser tab |
| Rust/Axum API | Serves demo shows, seat availability and booking requests | In-memory process state; resets when the server restarts |

GitHub Pages publishes the browser simulation. The API is a separate local development service; it is not hosted as a live booking backend.

## Run locally

### 1. Try the browser demo

You need Python 3 to serve the static files locally. From the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Choose a sample showtime, move around the seat map with the arrow keys, and press Space or Enter to toggle a seat. Confirming a selection updates only the current tab's demo state. Reload the page to restore the sample inventory.

Run the browser checks with Node.js 22 or later; no npm install is required:

```sh
node --check app.js
node --check contribute/tasks.js
node --test
```

For an additional local Chrome layout and interaction check:

```sh
node scripts/browser-smoke.mjs
```

Set `CHROME_BIN` if your Chrome executable is not named `google-chrome`.

### 2. Run the Rust API

Install stable Rust using [rustup](https://rustup.rs/). From the repository root, run:

```sh
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace --all-features
cargo run -p booking-api
```

The API listens on `http://127.0.0.1:3000`. Start by checking:

```sh
curl http://127.0.0.1:3000/api/shows
```

The API serves JSON. To connect the browser interface, use a local same-origin web server that serves the static files and forwards `/api/` requests to the loopback API, then open `/?mode=api` through that server. A plain Python static file server does not provide this proxy. API mode reports failures and offers a retry; it does not silently fall back to simulated bookings.

See the [Rust/Axum booking API guide](https://svajagan.github.io/seats-movie-open-source-experimental/guides/rust-axum-booking-api/) for endpoints, request examples and validation behavior.

## API reference

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/api/shows` | List demo showtimes |
| `GET` | `/api/shows/{show_id}/seats` | Read seat availability |
| `POST` | `/api/bookings` | Create a demo booking |

Example booking request:

```json
{
  "show_id": "show-001",
  "seats": ["A1", "A2"]
}
```

The API limits request bodies to 16 KiB and each booking to eight seats. Invalid input returns structured JSON errors; a seat that is no longer available returns HTTP `409 Conflict`. The server serializes booking mutations within this one process. There is no public endpoint for listing all bookings.

## Architecture

- `crates/booking-domain` — framework-independent Rust booking rules, seat validation, availability and price calculation.
- `crates/booking-api` — Axum HTTP API for demo shows, seat maps and booking creation.
- `index.html`, `styles.css`, `app.js` — browser experience and explicit browser/API modes.
- `contribute/` — contributor task board, issue links and copyable task briefs.
- `agent-tasks.md` — task list and guidance for working with coding agents.

The design keeps booking rules in Rust and HTTP transport in Axum. The domain validates all requested seats before mutating inventory, so a failed multi-seat booking does not partially reserve seats.

## Known limitations and security boundary

This repository is not production-ready and must not be used for real bookings or exposed as a public booking API. The Rust service currently:

- Uses in-memory demo data that resets when the process restarts.
- Binds to `127.0.0.1:3000` by default.
- Has no authentication, authorization, durable database, distributed locking, or rate limiting.
- Does not process payments, issue real tickets, or connect to live cinema inventory.

Do not submit personal, customer or payment information. A production service would need, at minimum, persistent transactional storage, expiring seat holds, authentication and authorization, rate limiting, monitoring, backup/recovery, privacy review and a security assessment. See [SECURITY.md](SECURITY.md) for the full policy and reporting instructions.

## Engineering principles

- Keep domain rules independent of the HTTP framework.
- Validate the full seat selection before changing inventory.
- Make multi-seat booking operations all-or-nothing.
- Treat server-side availability and prices as authoritative in API mode.
- Prefer stable, idiomatic Rust and minimal dependencies.
- Add regression tests for booking and validation behavior.
- Never silently replace a failed API request with a simulated booking.

## Contributing

Contributions are welcome from Rust developers, frontend engineers, accessibility testers, documentation writers, security reviewers and first-time contributors.

1. Browse [open issues](https://github.com/svajagan/seats-movie-open-source-experimental/issues) and [pull requests](https://github.com/svajagan/seats-movie-open-source-experimental/pulls).
2. Read [AGENTS.md](AGENTS.md), [.github/CONTRIBUTING.md](.github/CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md).
3. Comment on an issue to coordinate before starting substantial work.
4. Fork the repository, create a focused branch, test your change and open a pull request against `main`.

Do not push directly to the upstream `main` branch. You do not need upstream write access to contribute.

AI coding assistants may help with research, implementation and tests. The human submitting a pull request remains responsible for reviewing the complete diff, running relevant checks, checking licensing and security, and disclosing the assistant/model used. Read the [AI contribution guidance](.github/CONTRIBUTING.md#ai-assisted-pull-requests).

**Want a small first task?** Try a keyboard accessibility report, verify an API example, or improve a setup instruction. The [interactive contributor board](https://svajagan.github.io/seats-movie-open-source-experimental/contribute/) and [task guide](agent-tasks.md) help you get started.

## Project identity and attribution

This is an independent open-source engineering demo, **not the official seats.movie website or product**. It is not affiliated with or endorsed by Sunith or seats.movie.

The original idea, concept and creative direction are attributed to **Sunith**, creator of [seats.movie](https://seats.movie/). This repository is an independent implementation; it does not copy seats.movie source code, assets, branding, private materials or APIs. The MIT license applies only to original code in this repository.

You can [visit the original seats.movie website](https://seats.movie/) directly. This is a normal, user-initiated external link; the demo does not redirect visitors automatically.

## Community recognition and ideas

The [contributor page](https://svajagan.github.io/seats-movie-open-source-experimental/contribute/) includes a public idea form and community recognition:

- Visitors may submit a public nickname and suggestion without a GitHub account or email address; explicit consent is required.
- Submitted ideas are queued for review and may be published as public GitHub issues. A receipt confirms queuing, not acceptance or publication.
- The top-contributor list shows up to five public GitHub accounts by commit count. Website display names are self-reported and are not verified identities.

See [SECURITY.md](SECURITY.md#public-idea-submissions) for submission, moderation and privacy details.

## CI and security checks

Pull requests and pushes to `main` run repository checks, JavaScript/static tests, Gitleaks secret scanning, CodeQL analysis, and Rust formatting, Clippy, tests and dependency-audit checks when the Cargo workspace is present. Automated checks help find issues but do not prove the project is secure. Human review is still required.

## Search engine notifications

A push to `main` with `[indexnow]` in the head commit message opts into an IndexNow notification after the Pages deployment. The job verifies the public ownership file and all four expected HTML pages against the deployed commit before submitting canonical URLs. A successful submission acknowledges receipt only; it does not guarantee crawling, indexing or ranking.

The project-scoped `indexnow.txt` is a public ownership proof. Never place API credentials in it. The Pages job records the response status; tests use mocked responses and do not contact IndexNow.

## License

Original code in this repository is released under the [MIT License](LICENSE). This license does not grant rights to seats.movie, Sunith's original idea or work, third-party names, trademarks or materials.
