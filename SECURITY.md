# Security Policy

## Scope

This is an experimental static website. It does not process payments, issue real tickets, or connect to a production booking backend.

## Reporting a vulnerability

Please do not publish exploitable details in a public issue. Use GitHub's **Report a vulnerability** option in the repository's Security tab when available. Include the affected file, impact, and safe reproduction steps.

## Security checks

Pull requests and pushes to `main` run automated JavaScript syntax and repository checks, secret scanning, and CodeQL static analysis. Dependabot checks GitHub Actions dependencies weekly.

Automated scanners can miss issues and produce false positives. A human maintainer must review findings and approve changes. Never add real API keys, credentials, customer data, or payment details to this repository.
