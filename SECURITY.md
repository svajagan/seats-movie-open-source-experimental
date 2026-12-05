# Security Policy

## Project security status

This repository contains a browser prototype and a separate Rust booking API demonstration. Neither is a production booking service.

The Rust API uses in-memory state and binds to `127.0.0.1` by default. It has no authentication, authorization, durable storage, rate limiting, production TLS configuration, payment processing, or real ticket issuance. Do not expose it to the public internet, connect it to real customer data, or use it for real bookings or payments.

The demo API applies a request-body limit and basic booking-input bounds. These are defensive defaults, not a substitute for production controls. The browser prototype is not connected to the Rust API.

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
