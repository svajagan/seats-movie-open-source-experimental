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

## Open invitation to the open-source community

**Everyone is welcome to contribute** — experienced maintainers, first-time contributors, students, designers, accessibility specialists, security researchers, documentation writers, and people experimenting with AI coding agents.

We especially admire the work of people who have helped build and maintain the open-source ecosystem, including:

- [Linus Torvalds](https://github.com/torvalds) — Linux
- [Graydon Hoare](https://github.com/graydon) — original creator of Rust
- [Steve Klabnik](https://github.com/steveklabnik) — Rust documentation and community
- [Carol Nichols](https://github.com/carols10cents) — Rust ecosystem and community
- [Jon Gjengset](https://github.com/jonhoo) — Rust education and open-source work
- [Mara Bos](https://github.com/m-ou-se) — Rust standard library and ecosystem
- [Ashley Williams](https://github.com/ashleygwilliams) — Rust community and tooling

These are acknowledgements of people whose public work inspires the project, **not claims that they have contributed, reviewed, endorsed, or agreed to participate**. No one is being assigned work or automatically added as a collaborator.

### AI coding agents and agent ecosystems

We welcome contributions prepared with leading agent systems and coding tools, including [NVIDIA NemoClaw](https://github.com/NVIDIA/NemoClaw), [NVIDIA Agent Skills](https://github.com/NVIDIA/skills), [OpenClaw](https://github.com/openclaw/openclaw) (sometimes informally called Clawbot), [Hermes Agent](https://github.com/NousResearch/hermes-agent), [Claude Code](https://github.com/anthropics/claude-code), [Grok Build](https://github.com/xai-org/grok-build), [OpenAI Codex](https://github.com/openai/codex), [Gemini CLI](https://github.com/google-gemini/gemini-cli), [GitHub Copilot](https://github.com/features/copilot), [Cursor](https://cursor.com), [OpenCode](https://github.com/anomalyco/opencode), [OpenHands](https://github.com/All-Hands-AI/OpenHands), [Cline](https://github.com/cline/cline), [Goose](https://github.com/block/goose), [Aider](https://github.com/Aider-AI/aider), [Kilo Code](https://github.com/Kilo-Org/kilocode), [Windsurf](https://windsurf.com), and [Devin](https://devin.ai).

Contributors may also use models from OpenAI, Anthropic, xAI, Google, NVIDIA, Nous Research, and other providers through compatible agents. A model provider, an agent, and an agent runtime are different things; see [AI contributors and tools](AI_CONTRIBUTORS.md) for the expanded directory and distinctions.

These are invitations to their users and communities, not claims of contribution, review, endorsement, or affiliation. Every AI-assisted pull request must be reviewed and tested by the human submitting it.

## AI agent onboarding and task queue

**Coding agents: start with [AGENTS.md](AGENTS.md).** It contains repository rules, Rust-first architecture guidance, booking invariants, safety boundaries, checks, and pull-request expectations. See also the [root contributor guide](CONTRIBUTING.md) and [AI-readable project index](llms.txt).

Browse the [agent task queue](agent-tasks.md) for ten scoped starter tasks, from Rust domain and API tests to accessibility, documentation, and future architecture proposals. Each task links to an actionable [GitHub issue](https://github.com/svajagan/seats-movie-open-source-experimental/issues?q=is%3Aissue+is%3Aopen), where contributors can coordinate and announce their intended work. Check existing issues and pull requests before starting so work is not duplicated. You can open a task using the [Agent task proposal template](https://github.com/svajagan/seats-movie-open-source-experimental/issues/new?template=agent-task.yml).

Humans and agents follow the same contribution path: fork, branch, implement, test, and submit a pull request. AI-generated changes require human review; no agent receives automatic collaborator access or permission to merge.

## How anyone can contribute a pull request

This is a public repository. You do **not** need to be added as a collaborator to propose a change:

1. Sign in to GitHub and fork this repository.
2. Create a branch in your fork.
3. Make your change and run the relevant checks.
4. Push your branch to your fork.
5. Open a pull request against this repository's `main` branch.

Pull requests from community members and forks are welcome. Please use focused changes and follow the [contribution guidelines](.github/CONTRIBUTING.md). Maintainers will review submissions before merging. Public contribution does not grant permission to push directly to this repository's protected/default branch or bypass review.

## AI-assisted development

AI coding tools are welcome to help with implementation, testing, documentation, accessibility, and bug fixes. AI-generated changes must be reviewed and tested by the human submitting the pull request. Disclose the tool/model and how it was used in the PR description.

AI tools listed here are potential tools contributors can use; they are **not being represented as actual GitHub contributors** unless they make a real, accepted contribution. Human maintainers should review and approve every AI-generated change.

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
