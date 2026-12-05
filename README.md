# Seats Movie — Open Source Experiment

An independent technical experiment exploring a movie-seat booking interface.

## Original idea and ownership

**The original idea, concept, and creative direction belong to Sunith, the creator of [seats.movie](https://seats.movie/).** This repository acknowledges Sunith as the originator and does not claim ownership of his idea or original work.

This repository is a separate, independently written experiment. It is not the official seats.movie project and is not affiliated with or endorsed by Sunith. It does not copy seats.movie's source code, assets, branding, private materials, or APIs. The implementation here is a learning prototype; all movie titles, showtimes, seats, and prices are illustrative demo data.

Please direct credit for the original concept to Sunith. The MIT license in this repository applies only to original code contributed to this repository; it does not license Sunith's idea, seats.movie, or any third-party materials.

## What this demo includes

- Responsive movie-showtime interface
- Interactive seat selection and live price calculation
- Demo-only booking confirmation
- No payment processing or real ticket issuance

## Preferred language: Rust

Rust is preferred for new core application logic, backend services, booking rules, validation, and data processing. HTML and CSS remain suitable for the browser presentation layer. Consider Rust/WebAssembly for browser-side logic when it offers a clear benefit. The current prototype is still HTML, CSS, and JavaScript; it has not yet been rewritten in Rust.

See [contribution guidelines](.github/CONTRIBUTING.md) for Rust standards and required checks.

## AI-assisted development

AI coding tools are welcome to help with implementation, testing, documentation, accessibility, and bug fixes. See [AI contributors and tools](AI_CONTRIBUTORS.md) for free-to-install coding agents and how to contribute responsibly.

AI tools listed there are potential tools contributors can use; they are **not being represented as actual GitHub contributors** unless they make a real, accepted contribution. Human maintainers should review and approve every AI-generated change.

## Automated development workflow

Pull requests and pushes to `main` run:

- **Static checks:** JavaScript syntax, required project files, local asset references, and the Sunith attribution check.
- **Secret scanning:** Gitleaks scans repository changes for accidentally committed credentials and tokens.
- **CodeQL:** GitHub's static analysis checks JavaScript for security issues on pushes, pull requests, and a weekly schedule.
- **Rust checks:** When a Cargo.toml exists, CI runs rustfmt, Clippy, the Rust test suite, and cargo-audit dependency vulnerability checks.
- **Dependency maintenance:** Dependabot checks GitHub Actions dependencies weekly and opens update pull requests.

Pull requests use a review checklist covering attribution, clean-room implementation, testing, accessibility, secrets, and disclosure of AI assistance. See [SECURITY.md](SECURITY.md) and [contribution guidelines](.github/CONTRIBUTING.md).

Automated checks are not a substitute for human review. Review every AI-generated or automated change before merging.

## Run locally

Open `index.html` in a browser. No build step or dependencies are required.

## Deploy with GitHub Pages

The included GitHub Actions workflow publishes the repository root to GitHub Pages when changes are pushed to `main`. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** if it is not already selected.

## License

Original code in this repository is released under the MIT License. This license does not grant rights to seats.movie, Sunith's original idea or work, third-party names, trademarks, or materials.
