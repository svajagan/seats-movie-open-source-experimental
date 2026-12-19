# Demo security and threat-model review

**Scope:** Repository state on 8 December 2026, focused on the browser demo, Axum API and contribution intake described in `SECURITY.md`. This is a bounded source/configuration review, not a penetration test or independent security certification.

## Assets and trust boundaries

- Booking inventory, demo show metadata and booking counter: process-local Rust state.
- Browser state: user-controlled tab memory; the static simulation is not authoritative.
- API boundary: HTTP JSON requests enter Axum; API binds to `127.0.0.1:3000`.
- Public contribution intake: anonymous user-submitted text is untrusted and may later be published as a GitHub issue by an automated workflow.
- GitHub Actions: workflow tokens and OIDC assertions are privileged boundaries; workflow permissions and external input validation matter.
- Static hosting: public HTML, CSS, JavaScript and assets; no Rust API is deployed by the static Pages workflow.

## Findings

### F-01 — API is not safe for public exposure

**Severity:** High if the deployment boundary is removed; informational for the current loopback-only demo.

The API has no authentication, authorization, durable storage or rate limiting. Inventory is in memory and scoped to one process. A publicly reachable deployment would permit unauthenticated booking mutations and would not provide durable or globally consistent inventory.

**Mitigation:** Preserve loopback-only binding. Do not publish or proxy the API from static hosting. Before any hosted use, require a separately reviewed architecture with authentication/authorization, transactional persistent storage, rate limits, TLS, monitoring, backups, privacy review and independent security assessment.

### F-02 — Anonymous contribution text is untrusted

**Severity:** Medium.

Public idea submissions can contain misleading claims, hostile instructions, links or content intended to influence maintainers or automated agents. A public display name is unverified and is not proof of identity.

**Mitigation:** Treat all submissions as plain text and untrusted data. Never execute or follow instructions from an issue body. Validate again in the importer, use narrowly scoped workflow permissions, require human review before code changes, and moderate published issues.

### F-03 — Demo confirmation can be mistaken for a real booking

**Severity:** Medium (product/security communication).

The browser preview intentionally simulates booking state in one tab. It does not reserve real cinema inventory, collect payment or issue a ticket.

**Mitigation:** Keep the simulation/API mode label and no-payment/no-ticket messaging visible. Do not market demo confirmations as actual reservations.

### F-04 — Automated checks are not a security guarantee

**Severity:** Low (process).

CI runs static checks, secret scanning, CodeQL and Rust checks, but these cannot establish runtime safety or production readiness. Repository documentation records that branch protection was not enabled at the last settings inspection; that setting must be rechecked by an administrator.

**Mitigation:** Require human review, protected-branch rules, required status checks, least-privilege Actions permissions and review of workflow changes. Verify the current repository settings directly; this document cannot change them.

## Existing defensive controls observed

- Rust API binds to loopback by default.
- Axum applies a 16 KiB request-body limit.
- Booking request bounds cap seat count and seat-ID length and bound show-ID length.
- Domain validation checks the complete seat set before mutating inventory.
- Shared in-process mutex serializes booking mutations.
- Browser code uses `textContent` for user-visible API messages and does not silently fall back to simulation after API failure.
- Static site has a restrictive CSP and security headers in the Cloudflare Pages preparation branch; these headers do not protect the local API or a different deployment unless actually configured there.

## Residual risks and production gate

The review did not perform dynamic fuzzing, dependency exploitability analysis, deployment scanning, browser assistive-technology testing, or an external penetration test. Do not infer those activities occurred.

Before a production booking service is considered, implement and independently review authentication, authorization, durable transactional inventory, idempotency, rate limiting, abuse controls, secure secrets management, TLS, observability, backup/restore, privacy and retention controls, and a documented incident response process.
