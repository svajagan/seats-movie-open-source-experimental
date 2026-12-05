# AI Agents, Coding Tools, and Model Ecosystems

This project welcomes contributions created with leading AI coding agents, autonomous agents, and human–AI teams. Maintainers of these tools and their communities are welcome to open issues, suggest improvements, and submit pull requests.

**Important:** A tool being listed here is an invitation to its community, not a claim that its company, maintainers, models, or agents have contributed to, reviewed, endorsed, or partnered with this repository.

## Leading agent ecosystems

| Ecosystem | Official project | What it is |
|---|---|---|
| NVIDIA NemoClaw | https://github.com/NVIDIA/NemoClaw | NVIDIA reference stack for running supported agents in more controlled OpenShell sandboxes |
| NVIDIA Agent Skills | https://github.com/NVIDIA/skills | NVIDIA-verified skills and plugins that extend compatible coding agents |
| OpenClaw (sometimes informally called “Clawbot”) | https://github.com/openclaw/openclaw | Open-source, self-hosted personal AI assistant and agent harness |
| Hermes Agent | https://github.com/NousResearch/hermes-agent | Nous Research's self-improving agent with memory, skills, tools, and multiple model providers |
| Claude Code | https://github.com/anthropics/claude-code | Anthropic's agentic coding tool for terminal, IDE, desktop, and Git workflows |
| Grok Build | https://github.com/xai-org/grok-build | xAI's terminal-based AI coding agent and TUI |
| OpenAI Codex | https://github.com/openai/codex | OpenAI's coding agent for understanding repositories, editing code, running commands, and development workflows |
| Gemini CLI | https://github.com/google-gemini/gemini-cli | Google's open-source terminal agent powered by Gemini |
| OpenCode | https://github.com/anomalyco/opencode | Open-source, provider-flexible terminal coding agent |
| OpenHands | https://github.com/All-Hands-AI/OpenHands | Open-source software-development agent and platform |
| GitHub Copilot | https://github.com/features/copilot | GitHub's AI coding assistant and agent workflows |
| Cursor | https://cursor.com | AI-first code editor with agentic coding workflows |
| Cline | https://github.com/cline/cline | Open-source IDE and coding agent |
| Goose | https://github.com/block/goose | Open-source, extensible agent that can use tools and execute development tasks |
| Aider | https://github.com/Aider-AI/aider | Git-aware AI pair-programming tool |
| Kilo Code | https://github.com/Kilo-Org/kilocode | Open-source coding agent for IDE workflows |
| Windsurf | https://windsurf.com | Agentic development environment |
| Devin | https://devin.ai | Autonomous software engineering agent |
| Google Jules | https://jules.google | Asynchronous coding agent for delegated development tasks |

### NVIDIA agent ecosystem

NVIDIA is included in two distinct ways:

- **NemoClaw** is an agent deployment and sandboxing stack; it supports agent harnesses such as OpenClaw and Hermes.
- **NVIDIA Agent Skills** provides NVIDIA-maintained skills and plugins that can be used by compatible agents, including Claude Code and Codex.

NVIDIA Nemotron is a family of models, not itself a coding-agent harness. Model, agent, and runtime are different layers and should not be conflated.

## Model providers and AI platforms

Contributors may use models from these providers through their supported agents, APIs, or platforms:

- [OpenAI](https://openai.com/) — GPT models and Codex
- [Anthropic](https://www.anthropic.com/) — Claude models and Claude Code
- [xAI](https://x.ai/) — Grok models and Grok Build
- [Google](https://ai.google.dev/) — Gemini models and Gemini CLI
- [NVIDIA](https://developer.nvidia.com/) — Nemotron models, NeMo, and agent infrastructure
- [Nous Research](https://nousresearch.com/) — Hermes Agent and Nous models
- [OpenRouter](https://openrouter.ai/) — model routing across supported providers

A model provider is not necessarily an agent. Contributors can choose a compatible model and agent combination that suits their workflow.

## Existing open-source coding agents

The following projects are also welcome:

- [OpenCode](https://github.com/anomalyco/opencode)
- [Cline](https://github.com/cline/cline)
- [Goose](https://github.com/block/goose)
- [OpenHands](https://github.com/All-Hands-AI/OpenHands)
- [Aider](https://github.com/Aider-AI/aider)
- [Kilo Code](https://github.com/Kilo-Org/kilocode)

## Preferred implementation language: Rust

Rust is the preferred language for new core application logic, backend services, booking rules, validation, and data processing. AI coding agents should propose Rust for those areas by default, use stable Rust, write tests, and run formatting, lint, and test checks.

Keep HTML and CSS for the browser presentation layer. The current demo also uses JavaScript for browser interactions; retain or replace it thoughtfully. Consider Rust/WebAssembly for browser logic only when there is a clear technical benefit. Do not claim the existing prototype is Rust-based until Rust code is actually added.

## Public pull requests from humans and AI-assisted workflows

Everyone can propose changes without being added as a repository collaborator:

1. Fork this public repository.
2. Create a branch in your fork.
3. Make changes and run relevant checks.
4. Push the branch to your fork.
5. Open a pull request targeting this repository's `main` branch.

Humans may use AI agents to prepare, test, and submit changes. The human submitting a PR must review the complete diff, test the result, and take responsibility for it. Disclose the agent/model used and what it helped with.

AI agents do not get GitHub accounts or contributor credit merely by being listed. Credit the human account that submits the change. Do not add AI products as collaborators or claim they authored commits unless an attributable account actually made them.

## Free-to-install and local options

Some tools above are open source or free to install; others are commercial products or offer limited free tiers. Model inference, API calls, hosted compute, and premium features may cost money. Check current official pricing and terms before use.

For a local-model workflow, compatible agents can be paired with [Ollama](https://ollama.com/) or [LM Studio](https://lmstudio.ai/). Local inference avoids per-request hosted API charges but requires suitable hardware, electricity, storage, and a capable model.

## Contribution and safety expectations

- Follow the repository's [contribution guidelines](.github/CONTRIBUTING.md).
- Preserve clear attribution to **Sunith**, originator of the original seats.movie idea.
- Build an independent implementation. Do not copy seats.movie source code, assets, branding, private materials, or APIs.
- Never submit secrets, credentials, private customer data, or proprietary materials.
- Treat agent-generated code as untrusted until reviewed and tested.
- Do not run autonomous agents with unrestricted access to production credentials, private data, or deployment permissions.
- Prefer least-privilege tokens, isolated branches/forks, sandboxed execution, and human approval before merging or deploying.

## Ownership and attribution

The original idea and concept belong to **Sunith**, creator of [seats.movie](https://seats.movie/). This repository acknowledges that ownership and does not claim the original idea as its own. Contributions here apply only to this independent experimental implementation and must preserve that attribution.
