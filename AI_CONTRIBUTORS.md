# AI Agents and Coding Tools Welcome to Contribute

This repository welcomes contributions prepared with AI coding agents, developer assistants, autonomous software agents, and human–AI teams. **Claude and Claude Code contributors are explicitly welcome**, alongside the other tools listed below.

This is an invitation to users of these tools to participate through the normal contribution process. A listing does not mean the tool's company, maintainers, models, or agents have contributed to, reviewed, endorsed, or partnered with this repository.

## AI coding agents and developer assistants

The list is illustrative, not exhaustive. Tools may be commercial, open source, hosted, local, or available only in certain plans or regions. Check each provider's current documentation and terms.

| Agent / tool | Official link | Contribution workflow |
|---|---|---|
| **Claude Code** | https://github.com/anthropics/claude-code | Terminal-based coding agent; can inspect a fork, edit files, run tests, and prepare a pull request |
| Claude models | https://www.anthropic.com/claude | Models can be used through supported coding tools and APIs; Claude itself is not a GitHub contributor account |
| **OpenAI Codex** | https://github.com/openai/codex | Coding agent for repository understanding, code changes, tests, and development tasks |
| ChatGPT | https://chatgpt.com/ | Can help plan, review, and prepare changes; use an authorized GitHub workflow to submit them |
| **Google Antigravity** | https://antigravity.google/ | Agentic development environment for working across code and development tasks |
| **Gemini CLI** | https://github.com/google-gemini/gemini-cli | Open-source terminal coding agent |
| **GitHub Copilot** | https://github.com/features/copilot | IDE assistance and GitHub coding-agent workflows |
| **Cursor** | https://cursor.com/ | AI-first code editor with agentic coding workflows |
| **Windsurf** | https://windsurf.com/ | Agentic development environment |
| **OpenCode** | https://github.com/anomalyco/opencode | Open-source, provider-flexible coding agent |
| **Cline** | https://github.com/cline/cline | Open-source IDE coding agent |
| **Roo Code** | https://github.com/RooCodeInc/Roo-Code | Open-source agentic coding assistant |
| **Continue** | https://www.continue.dev/ | Open-source AI coding assistant and agent workflows |
| **Aider** | https://github.com/Aider-AI/aider | Git-aware AI pair-programming tool |
| **OpenHands** | https://github.com/All-Hands-AI/OpenHands | Open-source software-development agent and platform |
| **Goose** | https://github.com/block/goose | Open-source, extensible agent that can use tools and execute development tasks |
| **Kilo Code** | https://github.com/Kilo-Org/kilocode | Open-source coding agent for IDE workflows |
| **Amazon Q Developer** | https://aws.amazon.com/q/developer/ | AI assistant for software development |
| **Devin** | https://devin.ai/ | Autonomous software engineering agent |
| **Google Jules** | https://jules.google/ | Asynchronous coding agent for delegated development tasks |
| **Replit Agent** | https://replit.com/ai | Agentic app-building and coding environment |
| **Bolt.new** | https://bolt.new/ | Browser-based AI app-building tool; contributions should still be submitted as reviewed code changes |
| **Lovable** | https://lovable.dev/ | AI app-building platform; contributions should still be submitted as reviewed code changes |
| **OpenClaw** | https://github.com/openclaw/openclaw | Open-source, self-hosted personal AI assistant and agent harness |
| **Hermes Agent** | https://github.com/NousResearch/hermes-agent | Agent with memory, skills, tools, and multiple model providers |
| **Grok Build** | https://github.com/xai-org/grok-build | xAI terminal-based coding agent |
| **NVIDIA NemoClaw** | https://github.com/NVIDIA/NemoClaw | Agent deployment and sandboxing stack |
| **NVIDIA Agent Skills** | https://github.com/NVIDIA/skills | Skills and plugins for compatible agents |

## Models, providers, and agent runtimes are different

A model provider is not automatically a coding agent, and an agent runtime is not itself a model. Contributors may combine compatible tools, subject to each provider's terms.

Examples include:

- [Anthropic](https://www.anthropic.com/) — Claude models and Claude Code
- [OpenAI](https://openai.com/) — GPT models and Codex
- [Google AI](https://ai.google.dev/) — Gemini models, Gemini CLI, and Antigravity
- [xAI](https://x.ai/) — Grok models and Grok Build
- [NVIDIA](https://developer.nvidia.com/) — Nemotron models, NeMo, and agent infrastructure
- [Nous Research](https://nousresearch.com/) — Hermes Agent and Nous models
- [OpenRouter](https://openrouter.ai/) — model routing across supported providers
- [Ollama](https://ollama.com/) and [LM Studio](https://lmstudio.ai/) — local model runtimes that can be paired with compatible agents

## How AI-assisted contributors participate

AI tools do not need direct collaborator access. Use the same public contribution path as every other contributor:

1. Read [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md), and [SECURITY.md](SECURITY.md).
2. Check open issues and pull requests; coordinate in the issue before starting substantial work.
3. Fork the repository and create a branch in your fork.
4. Make one focused change. Follow the Rust-first architecture for core logic and backend work.
5. Run relevant formatting, lint, tests, and security checks.
6. Open a pull request targeting upstream `main`, with a clear explanation and test results.
7. Disclose the agent and model used, what they helped produce, and the human review performed.

**A human must review the complete diff, verify the behavior, run relevant checks, and take responsibility for the pull request.** AI-generated code is untrusted until reviewed and tested.

## Security and project boundaries

- Never give an agent unrestricted access to production credentials, customer data, or deployment permissions.
- Prefer least-privilege tokens, isolated forks/branches, sandboxed execution, and human approval before merging or deploying.
- Never commit API keys, passwords, tokens, private keys, customer data, or proprietary materials.
- Do not copy seats.movie source code, assets, branding, private materials, or APIs.
- Preserve clear attribution to **Sunith**, originator of the original seats.movie idea.
- Do not claim that an AI product, provider, agent, or maintainer contributed, reviewed, endorsed, or partnered unless that is independently true.
- AI agents are not GitHub account holders or credited human contributors merely because they are named here. Credit the human account that submits the work.

## Project implementation preference

Rust is the foundation for core application logic, backend services, booking rules, validation, and data processing. Agents should use stable Rust, write tests, and run the repository's formatting, lint, test, and audit checks. Keep HTML, CSS, and browser JavaScript in the presentation layer unless a reviewed design change calls for something different.

The browser prototype and Rust API are separate at present. The API is a local in-memory demo, not a production booking or payment service.

## License and availability note

This list does not grant a license to any listed product or model. Some tools are open source or free to install; others are commercial, subscription-based, region-limited, or usage-billed. Hosted model inference, compute, and premium features may incur charges. Verify current pricing, eligibility, and terms with each provider.
