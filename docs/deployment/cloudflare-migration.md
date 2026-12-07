# Cloudflare Migration Plan

**Status:** Architecture recommendation only; no Cloudflare deployment has been configured.
**Applies to:** Seats Movie independent demo.
**Current deployment:** GitHub Pages static site; the Rust/Axum API is local-demo only.

## Recommendation

Use **Cloudflare Pages for the static browser demo first**. Keep the Rust/Axum API as a local-only demo until a separate backend deployment design is approved and tested.

Do not assume the existing Axum binary can be deployed unchanged to a Cloudflare Worker. The current API starts a Tokio TCP listener on `127.0.0.1:3000`; Workers use a request/event runtime rather than a conventional process that binds a listening TCP port. The current API also stores inventory in process memory, which is not durable or safe as shared booking inventory across horizontally distributed isolates.

## Phase 0 — Confirm target and preserve rollback

Before changing deployment files, confirm:
- Cloudflare Pages or Workers is the intended product for the frontend.
- The desired public hostname and DNS ownership.
- Whether GitHub Pages should remain live as rollback until Cloudflare is verified.
- Whether the API is still local-demo-only (recommended) or needs a separately designed hosted backend.

Never change registrar nameservers, DNS records, canonical URLs, or production routing based only on this document.

## Phase 1 — Static frontend on Cloudflare Pages

The current frontend is plain HTML, CSS, JavaScript, and local assets. It has no framework build step or npm dependency requirement. This makes the static frontend a good candidate for Pages.

Proposed Pages settings (represented in repository configuration):
- Connect the GitHub repository and the reviewed deployment branch.
- Build command: `node scripts/build-pages.mjs`.
- Build output directory: `dist` (configured in `wrangler.toml`).
- The build script copies only the explicit public asset allowlist; it excludes Rust source, repository metadata, private docs, and Wrangler configuration.
- Preserve relative asset paths and the `/contribute/` route.
- Keep the browser simulation as the default experience.

The repository includes `wrangler.toml`, `_headers`, and a staging script with a test that checks the published tree. Do not point Cloudflare at the raw repository root; use the generated `dist` directory.

If a Cloudflare Pages project already exists, first run `npx wrangler pages download config <existing-project-name>` in a local clone and compare the downloaded settings with `wrangler.toml`. Cloudflare treats a Wrangler Pages config as the source of truth; do not deploy until existing bindings, compatibility settings, and project configuration have been reconciled.

## Phase 2 — Routing and API behavior

The browser client calls same-origin `/api` only when explicitly placed in API mode. The static demo is the default and must continue to work without a backend.

- Do not configure a fake `/api` origin or silently route API errors to simulated bookings.
- If the API is not deployed, leave API mode disabled and document the local-only API.
- If a future Worker API is approved, implement and test a Worker-compatible handler using the Workers runtime and a durable shared data store. Do not just wrap the existing TCP listener.
- Cloudflare Durable Objects may be evaluated for strongly coordinated per-show inventory, but require a reviewed data model, lifecycle, idempotency, and concurrency design.
- D1 or another durable store may be evaluated for show/catalog data and booking records; seat reservation transactions and conflict handling must be explicitly proven.
- Never present in-memory demo bookings as real reservations.

## Phase 3 — Domain, canonical URLs, and security

Once the target hostname is confirmed and the Cloudflare deployment is live:
1. Verify HTTPS and custom-domain ownership.
2. Verify all static routes, assets, and trailing-slash behavior.
3. Verify the CSP still permits only required resources and connections.
4. Update canonical, Open Graph, Twitter, sitemap, robots, and structured-data URLs together in a separate reviewed change.
5. Keep the independent-demo notice, Sunith attribution, non-affiliation wording, and user-initiated link to `https://seats.movie/` unchanged.
6. Keep GitHub Pages available until smoke tests and rollback are proven.

Do not add permissive wildcard CORS, public admin endpoints, secrets in frontend variables, or payment/ticket flows as part of a hosting migration.

## Cloudflare dashboard setup

For a new Pages project, connect the repository, choose `main` as the production branch, set build command to `node scripts/build-pages.mjs`, and set build output to `dist`. Keep preview deployments enabled for pull requests. For an existing Pages project, reconcile its downloaded Wrangler config first as described above. Cloudflare's Git integration deploys pushes and creates preview deployments; a PR preview should be validated before switching the production hostname.

## Known pre-deployment blocker: idea submission CSP

The contributor idea form sends a browser `fetch` request to `https://seats-movie-ideas.insightfulbottle32.chatgpt.site/ideas` from `contribute/ideas.js`. The current CSP in the protected root `index.html` and the proposed Cloudflare `_headers` policy use `connect-src 'self'`, which does not allow that external origin. This means the idea submission request can be blocked by the browser CSP even though the rest of the static demo works.

Before calling the Cloudflare migration complete, the maintainer must explicitly review a narrowly scoped CSP update that adds only `https://seats-movie-ideas.insightfulbottle32.chatgpt.site` to `connect-src` in both the HTML meta policy and Cloudflare `_headers`. Do not use a wildcard. The `index.html` change is protected by `AGENTS.md` and must not be made without explicit maintainer approval. Until then, treat idea submission as a known blocker and test it separately from the seat-map demo.

## Verification checklist

- [ ] Cloudflare Pages project and branch settings confirmed.
- [ ] Public asset allowlist reviewed.
- [ ] Root route and `/contribute/` load.
- [ ] CSS, JS, SVG, and PNG assets return successfully.
- [ ] Keyboard navigation and seat selection work on mobile and desktop.
- [ ] Browser simulation works with no API.
- [ ] API mode displays a clear failure when the API is unavailable and never silently simulates.
- [ ] No Rust source, private docs, secrets, or repository metadata are published.
- [ ] CSP, attribution, non-affiliation notice, and original-site link remain intact.
- [ ] Custom domain, canonical metadata, sitemap, and robots are correct.
- [ ] Rollback to the prior GitHub Pages deployment is documented and tested.

## Explicitly out of scope

This plan does not deploy the API, provision databases, change DNS, modify canonical website identity, add payments, issue tickets, or claim production readiness.
