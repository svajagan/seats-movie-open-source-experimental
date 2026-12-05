# AI Contributors and Free Coding Tools

This project welcomes contributions made with AI coding assistants. The tools below are free to install or open source. **The model or inference behind a tool may still cost money** unless you use a genuinely free allowance or run a local model.

## AI coding-agent communities

The following open-source projects and their maintainers are welcome to submit issues, suggestions, documentation, tests, and pull requests:

- [OpenCode](https://github.com/anomalyco/opencode) — terminal-based coding agent
- [Cline](https://github.com/cline/cline) — IDE coding agent with approval-based actions
- [Goose](https://github.com/block/goose) — desktop and terminal agent
- [OpenHands](https://github.com/All-Hands-AI/OpenHands) — software-development agent
- [Aider](https://github.com/Aider-AI/aider) — Git-aware pair programmer
- [Kilo Code](https://github.com/Kilo-Org/kilocode) — IDE coding agent
- [OpenAI Codex CLI](https://github.com/openai/codex) — terminal coding agent

These are invitations to their communities, not claims of contribution, review, endorsement, or affiliation. AI agents do not become GitHub contributors merely by being listed; credit the human account that submits a change.

## Preferred implementation language: Rust

Rust is the preferred language for new core application logic, backend services, booking rules, validation, and data processing. AI coding agents should propose Rust for those areas by default, use stable Rust, write tests, and run formatting, lint, and test checks.

Keep HTML and CSS for the browser presentation layer. The current demo also uses JavaScript for browser interactions; retain or replace it thoughtfully. Consider Rust/WebAssembly for browser logic only when there is a clear technical benefit. Do not claim the existing prototype is Rust-based until Rust code is actually added.

## Free-to-install coding agents

| Tool | How it can help | Cost note | Project |
|---|---|---|---|
| OpenCode | Terminal-based coding agent; can work across files and run tests | Tool is open source; model/provider may be paid. Can connect to local models | https://github.com/anomalyco/opencode |
| Cline | IDE coding agent with approval-based actions | Extension is free; model use may require a key or local model | https://github.com/cline/cline |
| Goose | Desktop and terminal agent with tool integrations | Open source; use a local model for a no-API-bill setup | https://github.com/block/goose |
| OpenHands | Autonomous software-development agent; useful for issues and larger tasks | Self-hostable/open source; model/runtime resources may cost | https://github.com/All-Hands-AI/OpenHands |
| Aider | Git-aware pair programmer for focused changes | Open source; model may be paid or local | https://github.com/Aider-AI/aider |
| Kilo Code | IDE coding agent with multiple modes and providers | Free to install; provider/model limits and pricing can vary | https://github.com/Kilo-Org/kilocode |
| OpenAI Codex CLI | Terminal coding agent | CLI is open source; model access depends on your plan or API setup | https://github.com/openai/codex |

Availability, free quotas, provider terms, and project maintenance can change. Check each official project before installing. A free agent application does not automatically mean unlimited free AI model usage.

## Completely local / no model API bill

You can pair a compatible coding agent with a local model runtime such as [Ollama](https://ollama.com/) or [LM Studio](https://lmstudio.ai/). This avoids per-request model API charges, but requires suitable hardware, storage, electricity, and a model that performs well enough for the task.

## How AI-assisted contributions are credited

- AI tools are assistants, not legal authors or GitHub account owners.
- Do not add an AI product as a GitHub collaborator or claim it made a commit unless that actually happened through an attributable account.
- In a pull request, disclose the AI tool/model used and describe what it helped with.
- A human contributor must review the code, run the relevant checks, and take responsibility for the submission.
- Never paste secrets, API keys, private customer data, or credentials into an AI tool.
- Do not ask an AI tool to copy seats.movie source code, assets, branding, private materials, or APIs.

## Ownership and attribution

The original idea and concept belong to **Sunith**, creator of [seats.movie](https://seats.movie/). This repository acknowledges that ownership and does not claim the original idea as its own. Contributions here apply only to this independent experimental implementation and must preserve that attribution.
