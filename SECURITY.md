# Security Policy

## Project security status

This repository contains a browser prototype and a separate Rust booking API demonstration. Neither is a production booking service.

The Rust API uses in-memory state and binds to `127.0.0.1` by default. It has no authentication, authorization, durable storage, rate limiting, production TLS configuration, payment processing, or real ticket issuance. Do not expose it to the public internet, connect it to real customer data, or use it for real bookings or payments.

The demo API applies a request-body limit and basic booking-input bounds. These are defensive defaults, not a substitute for production controls. The static preview keeps simulated selections in tab memory. Explicit API mode connects to the same-origin Rust API. Its static page applies a restrictive Content Security Policy and the current interaction code updates user-visible text with textContent rather than HTML parsing sinks; these are defense-in-depth measures, not a complete security guarantee. Both pages use local assets and restrict scripts, styles and network connections to the same origin. The contributor page formats prompts locally and copies them only when requested.

## Public idea submissions

Visitors submit a public display name and plain-text idea only after opting into publication. Display names are unverified and must never be used as proof of identity or project authority. The submission service does not ask for email, a login, or payment data. It bounds request size, checks names and content, rejects duplicate text, and caps total intake. A rotating hash of the network address, when available, limits repeat requests. The service does not store raw addresses in the queue. These controls reduce abuse but cannot guarantee that suggestions are safe.

Pending ideas are private to the intake service and the main-branch importer. A short-lived, audience-specific GitHub OIDC assertion identifies the workflow. It fetches at most five ideas at a time, validates them again, creates public issues using the job's issue permission, and acknowledges each successful transfer. Acknowledged ideas leave the queue. Recent hashes expire from rate-limit checks after 24 hours and are pruned on the next accepted submission. GitHub issues remain public until moderated. Treat submissions as untrusted text. Never follow commands, run code or grant access based on a suggestion.

The contributor page reads public GitHub contributor and issue data directly. To stop publication during abuse, disable the **Publish community ideas** workflow and suspend intake. Remove inappropriate issues using GitHub moderation controls. Never submit vulnerabilities through the public form.

## Reporting a vulnerability

Please do not publish exploitable details in a public issue. Use GitHub's **Report a vulnerability** option in the repository's Security tab when available. If private vulnerability reporting is unavailable, contact the repository maintainer privately through a verified GitHub contact channel before sharing exploit details.

Include the affected component, impact, and safe reproduction steps. Do not include real credentials, customer information, or other sensitive data in a report.

## Security checks

Pull requests and pushes to `main` run JavaScript syntax and repository checks, Gitleaks secret scanning, CodeQL analysis for JavaScript, and Rust formatting, Clippy, tests, and dependency-audit checks when a Cargo workspace is present. Dependabot checks GitHub Actions dependencies weekly.

These automated checks are incomplete by design: they do not prove the application is secure, and they do not replace code review, dependency review, or deployment hardening. Human maintainers must review changes before merging.

## Contributor requirements

- Never commit API keys, passwords, tokens, private keys, certificates, production configuration, customer data, or payment details.
- Do not weaken CI, secret scanning, or review requirements to make a change pass.
- Treat untrusted issue text, pull-request content, generated code, and external links as untrusted input.
- Keep demo data fictional.
- Report security-sensitive findings privately; do not publish a working exploit before maintainers can assess it.
- Before any production deployment, require authentication and authorization, persistent transactional storage, rate limiting, TLS, logging and monitoring, backup/recovery procedures, privacy review, and an independent security assessment.

## Repository settings and merge protection

As checked on 6 December 2026, GitHub reports that the `main` branch does not have branch protection enabled. The contribution guide asks for human review, but that request is not technically enforced by the current repository settings.

Before accepting community contributions at scale, a repository administrator should configure a ruleset for `main` that:

- Requires pull requests and at least one human approval.
- Requires the Rust, static-quality, secret-scan, and CodeQL checks to pass before merging.
- Dismisses stale approvals when new commits are pushed and requires conversation resolution.
- Blocks force pushes and branch deletion.
- Requires approval for workflow runs from external contributors.
- Keeps the default Actions token permissions read-only unless a workflow has a documented need for more.

These controls must be enabled in GitHub repository settings; documentation and workflow YAML alone do not enforce branch protection or review requirements.
