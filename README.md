# Seats Movie — open-source movie seat booking in Rust

Try a 48-seat cinema map, find two seats together and compare showtimes. The browser simulation works without a backend. The separate Rust and Axum API demonstrates server-side seat validation and all-or-nothing bookings.

[**Try the demo**](https://svajagan.github.io/seats-movie-open-source-experimental/) · [**Find a contribution**](agent-tasks.md) · [**Open issues**](https://github.com/svajagan/seats-movie-open-source-experimental/issues) · [**Visit the original seats.movie website**](https://seats.movie/)

![Seats Movie interactive demo with a cinema seat map](assets/seats-demo.png)

## Your first contribution

You can start without installing Rust or using an AI tool. [Share an idea](https://svajagan.github.io/seats-movie-open-source-experimental/contribute/#ideas) from any device or [suggest a direction on GitHub](https://github.com/svajagan/seats-movie-open-source-experimental/issues/new?template=idea.yml). Public GitHub discussions require a GitHub account.

- **Test the interface** with a keyboard or screen reader and share [accessibility findings](https://github.com/svajagan/seats-movie-open-source-experimental/issues/12).
- **Write documentation** by verifying an [API example](https://github.com/svajagan/seats-movie-open-source-experimental/issues/10).
- **Write Rust tests** for [partial booking failures](https://github.com/svajagan/seats-movie-open-source-experimental/issues/8).
- **Work with an AI agent** using a copyable brief from the [task board](https://svajagan.github.io/seats-movie-open-source-experimental/contribute/) or the [Markdown task guide](agent-tasks.md). Review the diff yourself, run checks and disclose assistance.

Check issue status and coordinate before starting. Read [AGENTS.md](AGENTS.md), [contribution instructions](.github/CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md) and [security policy](SECURITY.md).

## Important distinction

This is an independent open-source engineering demo, **not the official seats.movie website or product**. It is not affiliated with or endorsed by Sunith or seats.movie. The demo includes a prominent link to [visit the original seats.movie website](https://seats.movie/). That destination is intentionally a normal external link; visitors are not redirected automatically.

## What it is

Seats Movie is an independent open-source implementation exploring the backend and browser foundations for movie and event seat booking. The Rust domain validates complete seat selections before mutating inventory, preventing partial reservations within a booking operation. The API serializes booking mutations within one process.

**Original idea attribution:** The original idea, concept, and creative direction belong to **Sunith**, creator of [seats.movie](https://seats.movie/). This repository is an independent implementation, not the official seats.movie project and not affiliated with or endorsed by Sunith. It does not copy seats.movie source code, assets, branding, private materials, or APIs. The MIT license applies only to independently authored code in this repository.

## Current architecture and status

- `crates/booking-domain` — framework-independent Rust booking rules, seat validation, availability, and price calculation.
- `crates/booking-api` — Axum API for demo shows, seat maps, and booking creation.
- `index.html`, `styles.css`, `app.js` — browser simulation, with an explicit mode for the same-origin API.
- `contribute/` — task filters, issue links and copyable prompts. No account or AI service is required to browse.

The API currently uses in-memory demo data and binds to `127.0.0.1:3000`. Its inventory resets on restart. It has no authentication, authorization, durable storage, rate limiting, production TLS configuration, payment processing, or real ticket issuance. It is not production-ready and must not be exposed publicly or used with personal/payment data.

## Cloudflare Pages migration

The repository includes an allowlist-based static build for a planned Cloudflare Pages deployment. It stages only the public website files into `dist/`; it does not publish Rust source, internal documentation, or repository metadata.

```sh
node scripts/build-pages.mjs
```

Configure Cloudflare Pages with build command `node scripts/build-pages.mjs` and output directory `dist`. See the [Cloudflare migration plan](docs/deployment/cloudflare-migration.md) before connecting an existing project or changing DNS. The current live-site canonical URLs and GitHub Pages workflow remain unchanged until the Cloudflare deployment and hostname are verified.

## Run locally

### Browser demo

From the repository root, serve the files on loopback with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the demo](http://127.0.0.1:8000/) or the [contributor guide](http://127.0.0.1:8000/contribute/). Choose a showtime and use the arrow keys to move across the seat map. Space or Enter toggles a seat. Confirmation updates only that showtime in the current tab. Reset or reload to restore the sample inventory. GitHub Pages uses this mode.

Run the website checks with Node.js 22+ and no npm dependencies.

```sh
node --check app.js
node --check contribute/tasks.js
node --test
```

For a local Chrome layout and interaction check, run `node scripts/browser-smoke.mjs`. Set `CHROME_BIN` to your Chrome executable if it is not named `google-chrome`.

### Cloudflare Pages (static frontend)

The browser demo is a static HTML/CSS/JavaScript site, so Cloudflare Pages can host it without moving the Rust API or adding a server runtime. The repository includes a staging script that copies only the approved public website files into `dist/`; it deliberately excludes Rust source, internal documentation, and repository metadata.

Build and preview locally:

```sh
node scripts/build-pages.mjs
npx wrangler pages dev dist
```

For a new Pages project, connect this repository, use `main` as the production branch, set the build command to `node scripts/build-pages.mjs`, and set the build output directory to `dist`. Pull requests can use Cloudflare preview deployments before changing the production hostname.

If a Pages project already exists, first reconcile its current dashboard settings with the checked-in `wrangler.toml`. Cloudflare recommends downloading the existing project configuration with `npx wrangler pages download config <project-name>`; do this in a clean working tree and review the generated changes before committing, because the command can overwrite the local Wrangler file.

This migration prepares only the static frontend. The Axum API remains a loopback-only, in-memory demo; it is not deployed by Pages. Keep GitHub Pages available as rollback until the Cloudflare preview, headers, contributor form, and custom-domain routing have all been verified. See [the Cloudflare migration plan](docs/deployment/cloudflare-migration.md) for the staged checklist and API boundary.

### Rust API

Install stable Rust with [rustup](https://rustup.rs/), then:

```sh
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace --all-features
cargo run -p booking-api
```

The API listens on `http://127.0.0.1:3000`. Try `curl http://127.0.0.1:3000/api/shows`. The API serves JSON only.

To connect the interface, use a local same-origin server that serves the static files and forwards `/api/` to the loopback API. Open `/?mode=api` there. An explicit `booking-api-base` meta tag also opts into API mode. A plain Python file server has no proxy. API failures display an error and retry control, and never switch to simulated bookings.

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

## Community recognition and ideas

The [website form](https://svajagan.github.io/seats-movie-open-source-experimental/contribute/#ideas) accepts a public nickname and suggestion without GitHub sign-in or email. Consent is required. Save the receipt prefix to find the published issue. The importer is scheduled at minutes 17 and 47 of each hour and can be run manually from Actions. Scheduling and queue delays are possible. A receipt confirms queuing only.

[Top contributors](https://svajagan.github.io/seats-movie-open-source-experimental/contribute/#community) lists up to five public GitHub accounts by commit count. Recent suggestions show their authors separately. Website names are self-reported and the GitHub Actions bot publishes on their behalf. See [security and moderation](SECURITY.md#public-idea-submissions).

## IndexNow notifications

A push to this repository’s `main` with `[indexnow]` in the head commit message opts into a notification after Pages deploys. Use this tag when both public pages change. The read-only job checks the public verification file and both HTML pages against the deployed commit before sending their canonical URLs in one POST. The project-scoped `indexnow.txt` is a public ownership proof. Never put API credentials in this file.

The Pages job log records the HTTP status. A 200 acknowledges receipt, while 202 means ownership validation is pending. Neither guarantees indexing. The tests use mocked responses and never contact IndexNow.

## License

Original code in this repository is released under the MIT License. This does not grant rights to seats.movie, Sunith's original idea or work, third-party names, trademarks, or materials.
