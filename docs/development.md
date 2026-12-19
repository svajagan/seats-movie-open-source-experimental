# Rust development and verification

## Prerequisites

- Stable Rust toolchain installed with [rustup](https://rustup.rs/).
- Node.js 22 or newer for browser and repository tests.
- `cargo-audit` installed for the dependency audit (`cargo install cargo-audit`).
- Python 3 only if you want to serve the static site with the simple local HTTP server.

The workspace declares Rust 1.75 as its minimum version. Use the current stable toolchain for development and CI; the minimum-version claim should be verified in a dedicated MSRV CI job before it is treated as continuously tested.

## Browser demo

From the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. The static preview is a simulation and does not need the Rust API.

Run browser checks:

```sh
node --check app.js
node --check contribute/tasks.js
node --test
```

For the optional Chrome smoke test, run `node scripts/browser-smoke.mjs`. Set `CHROME_BIN` when Chrome is not available as `google-chrome`.

## Rust API

The API is a local demo and binds to `127.0.0.1:3000`:

```sh
cargo run -p booking-api
```

In another terminal, verify `curl http://127.0.0.1:3000/health` and `curl http://127.0.0.1:3000/api/shows`.

Run the required workspace checks:

```sh
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace --all-features
cargo audit
```

## Common setup problems

- If Cargo cannot find a package, run commands from the repository root so Cargo discovers the workspace manifest.
- If port 3000 is already occupied, stop the other local process before starting the API. Do not change the bind address to a public interface.
- A plain Python static server does not proxy `/api`; the default browser simulation works there. API mode requires an explicitly configured same-origin proxy and must never silently fall back to simulated inventory.
- If `cargo audit` is missing, install `cargo-audit` as shown above. Do not suppress advisory failures without reviewing the advisory and documenting an approved exception.

The API is not production-ready: it uses in-memory data, has no authentication or durable storage, and does not process payments or issue tickets.
