# GitHub Copilot in VS Code

A practical guide to GitHub Copilot in Visual Studio Code. This guide covers current Copilot workflows, model and agent selection, context, customization, approvals, and safe use.

**Last reviewed:** 2026-12-17  
**Scope:** VS Code on desktop and web; availability can vary by VS Code release, Copilot plan, organization policy, and selected agent harness.

## Table of Contents

- [What Copilot Can Do](#what-copilot-can-do)
- [Setup](#setup)
- [Choose a Working Surface](#choose-a-working-surface)
- [Modes and Agent Harnesses](#modes-and-agent-harnesses)
- [Models and AI Credits](#models-and-ai-credits)
- [Provide the Right Context](#provide-the-right-context)
- [Customize Copilot](#customize-copilot)
- [Tools and MCP](#tools-and-mcp)
- [Local and Cloud Work](#local-and-cloud-work)
- [Workflow Examples](#workflow-examples)
- [Approvals and Safety](#approvals-and-safety)
- [Privacy and Security](#privacy-and-security)
- [Troubleshooting](#troubleshooting)
- [Official Resources](#official-resources)

---

## What Copilot Can Do

Modern Copilot is more than a chat panel or code-completion engine. Use it at the level that matches the task:

| Need | Recommended experience |
| --- | --- |
| Complete code or the next edit while typing | Inline suggestions |
| Edit the selected code or terminal command in place | Inline chat |
| Ask questions or make focused changes in the workspace | Chat view |
| Run a multi-step implementation, debugging, or testing task | Agent in the Chat view or Agents window |
| Coordinate parallel or long-running work | Agents window |
| Repeat a project workflow | Prompt file, skill, or automation |
| Define persistent project conventions | Custom instructions |
| Give a recurring role dedicated instructions and tools | Custom agent |
| Connect GitHub, databases, documentation, or other external services | MCP server or connector |

Copilot may change files, run terminal commands, use MCP tools, or inspect a running application. The model cannot make those actions safe merely because a prompt says they are allowed. Review tool requests and test every result.

---

## Setup

### Sign in

1. Open VS Code and trust the workspace when prompted. Restricted Mode prevents agents from running tools or editing files.
2. Sign in from the Accounts menu, Copilot status item, or Chat view.
3. Use a GitHub account that has Copilot access, or configure a supported provider or API-key model when available.
4. Confirm the Copilot status in the Status Bar.

Signing in without a Copilot subscription may enroll an eligible account in a free plan. Copilot Free and paid plans have different allowances and feature availability.

### Current VS Code pieces

In current VS Code releases:

- The Copilot experience is generally available through built-in VS Code AI features and the Copilot Chat extension where applicable.
- Do not assume that installing an old separate chat extension or experimental Labs extension is required.
- Use **Extensions: Install Extensions** and verify the publisher and extension ID before installing.
- Organization-managed settings may disable models, agent harnesses, MCP servers, or network access.

Before working on proprietary code, review the GitHub Copilot Trust Center, VS Code telemetry settings, and your company's AI and source-code policies.

---

## Choose a Working Surface

### Inline suggestions

Inline suggestions appear as you type. A suggestion can be a completion or a predicted next edit.

- Accept the full suggestion with `Tab`.
- Press `Esc` to dismiss it.
- Use the suggestion controls or `Alt+\]` / `Alt+\[` on Windows to cycle where supported.
- Do not accept generated code without understanding it.

### Inline chat

Use `Ctrl+I` on Windows for a focused edit or terminal request near the cursor. Inline chat is useful for one file or selection, but it is less suitable than the Chat view for multi-file tasks that require tests and broad repository context.

### Chat view

Open **Chat: Open Chat** or use `Ctrl+Alt+I` on Windows. The Chat view runs beside the editor and can answer questions, search the workspace, edit files, run tools, and report changes.

Use the Chat view when the task has several steps or may require terminal or test tooling.

### Agents window

Use the Agents window to manage concurrent tasks, background sessions, worktrees, or multi-day work. This is a coordination surface, not a guarantee that an agent will perform a task correctly.

### Chat editor and Quick Chat

Chat editor tabs provide a larger or persistent workspace. Quick Chat is a temporary conversation for short questions and should not replace a session that needs durable context.

---

## Modes and Agent Harnesses

VS Code distinguishes a work surface from the agent implementation that performs the work.

### Built-in behavior

The Chat view or Agents window can operate in several styles of task:

| Task style | Use it for |
| --- | --- |
| Ask/explore | Explanations, architecture questions, and code navigation |
| Edit | A bounded, reviewable change to one or more files |
| Agent | A goal that requires search, edits, commands, tests, and iteration |
| Plan | Breaking a feature or migration into steps before implementation |

The exact labels and controls depend on the VS Code version and selected harness. A plan is a draft, not an approval or a substitute for repository tests.

### Agent harnesses

You can choose among supported agent harnesses such as Copilot, Claude, and Codex when your account and organization allow them.

- A harness supplies the tools and workflow around a model.
- Selecting a Claude model does not automatically turn the Copilot harness into the Claude harness.
- Harness support differs for instructions, MCP, permissions, sessions, and custom agents.
- Some third-party harnesses require separate setup or provider credentials.

Choose the simplest harness and surface that meet the task. Do not switch harnesses repeatedly while testing a result because instructions, tools, and behavior may differ.

### Session controls

Each chat session can expose controls for:

- **Session target:** local workspace, remote host, or cloud environment
- **Agent:** general-purpose or custom agent
- **Model:** provider and model
- **Permissions:** whether tools can run automatically or require approval

Before starting, decide whether files may be edited or commands may run. Use review/approval settings for unfamiliar repositories or production-adjacent tasks.

---

## Models and AI Credits

Available models vary by plan and organization. Do not use this guide to assume that a model name or limit is permanently available.

### Choose a model by job

| Job | Starting choice |
| --- | --- |
| Everyday coding and short questions | A fast, low-cost model |
| Larger implementation or debugging tasks | A capable coding model |
| Important architectural or ambiguous reasoning | A stronger reasoning model |
| Predictable cost | Auto model selection or a lower-multiplier model |
| Provider-specific requirements | BYOK or a supported provider account |

Use **Auto** when available if you want VS Code to balance quality and credit use. Switch to a specific model only when you need to reproduce a result or test a different approach.

Models can hallucinate, miss repository conventions, and produce plausible but incorrect code. Compare the result with tests and source code rather than trusting model confidence.

### Billing and usage

Copilot plans can include:

- Unlimited inline suggestions subject to service limits
- A monthly AI-credit or premium-request allowance
- Model multipliers that consume more of an allowance
- Separate billing for cloud sessions or other services

Check the Copilot status/dashboard in VS Code for current allowance and usage. For exact entitlements, pricing, and model multipliers, use the official GitHub Copilot plans and billing documentation; these values change over time.

Some provider accounts and API keys are billed directly by the provider. BYOK does not replace Copilot features such as inline suggestions and semantic search.

---

## Provide the Right Context

Good context is relevant, explicit, and bounded.

### Context additions

Type `#` in chat to discover available context mentions. Typical items include:

| Mention | Purpose |
| --- | --- |
| `#file` | Reference a specific file |
| `#folder` | Reference a directory |
| `#selection` | Include selected text |
| `#codebase` | Search for relevant workspace context |
| `#terminalSelection` | Include selected terminal output |
| `#fetch` | Use a web-fetch tool when available |

Available mentions vary by harness and VS Code version. Opening a file does not necessarily mean it was added to the request. Attach important files explicitly.

### Add images and browser context

Attach screenshots or UI mockups when a visual result matters. In the integrated browser or a running application, add only the element or page context required for the task.

### Implicit context

VS Code may include the active editor or other implicit context. Never assume that all relevant files are included. Ask the agent to reference the files it used, and verify its findings against the repository.

### Slash commands and prompts

Type `/` to see slash commands and installed prompt or skill workflows. `/plan`, `/review`, `/tests`, `/fix`, and similar commands are convenience entry points; their exact behavior depends on the VS Code build and extensions.

For a one-off task, put constraints directly in the prompt:

```text
Update the Firebase Analytics service in this repository.
Preserve existing public APIs and add focused unit tests.
Do not change deployment configuration.
Run the smallest test command that covers the changed service.
Report any unverified behavior.
```

---

## Customize Copilot

Open **Chat: Open Customizations** from the Command Palette to manage instructions, agents, prompts, skills, and MCP servers.

### Project instructions

Use `.github/copilot-instructions.md` or `AGENTS.md` for rules that apply throughout a repository. Keep instructions short, actionable, and tied to project commands or paths.

```markdown
# Project instructions

- Use semantic HTML5 elements.
- Preserve existing public APIs unless the task explicitly changes them.
- Add or update focused unit tests for behavior changes.
- Run the smallest relevant test command before reporting completion.
```

This repository currently defines general TypeScript and Angular conventions in [copilot-instructions.md](../.github/copilot-instructions.md).

For harness-specific or file-pattern instructions, use `.github/instructions/*.instructions.md` or the format supported by the selected harness.

### Targeted instructions

Use targeted instructions for different rules in tests, documentation, or generated code. An instruction file can use an `applyTo` pattern. Attach the file manually when a one-request requirement is not shared with the whole team.

### Custom agents

Create a custom agent for a recurring role with its own instructions and tools, such as:

- A read-only reviewer
- A test generator
- An implementation planner
- A documentation updater

Store workspace agents in `.github/agents/` and share them through source control. Keep shared conventions in project instructions, not duplicated in every agent.

Example agent metadata:

```markdown
---
name: Reviewer
description: Review code for incorrect behavior and missing tests without editing files
tools: ['read', 'search']
---
Review the supplied changes for incorrect behavior and unhandled errors.
Report actionable findings with file paths and line references.
Do not edit files or run terminal commands.
```

A custom agent's instructions are guidance, not a security boundary. Restrict tools and review actual tool activity.

### Skills and prompts

- **Prompt files** package a reusable instruction or task.
- **Skills** package reusable workflows and supporting scripts or resources.
- **Plugins** can distribute instructions, agents, skills, MCP servers, and related configuration.

Review third-party plugins and skills before installation. Prefer the narrowest workflow needed for a task.

---

## Tools and MCP

Model Context Protocol (MCP) servers and Copilot connectors provide tools and data that Copilot may not have in VS Code.

Examples include:

- GitHub and pull request operations
- Documentation search
- Database queries
- Browser automation
- Issue tracking
- Internal APIs

Before adding a server:

1. Verify the publisher and source.
2. Review the command or endpoint.
3. Check which credentials and workspace permissions it receives.
4. Use a workspace or user configuration with the smallest required scope.
5. Review each tool approval request.

Never put passwords or API keys in chat or shared configuration. For remote services, prefer managed authentication or environment variables.

MCP servers can execute code and access connected services. A low-impact test should verify both the server call and the returned result, not merely a plausible answer.

---

## Local and Cloud Work

Local and cloud execution are separate choices.

### Local agent sessions

A local agent uses the workspace on the local machine and can run terminal commands, tests, and installed MCP servers with your permissions. Keep sensitive files out of the workspace or protected by repository and workspace policies.

### Cloud sessions

A cloud session runs on managed compute. It may continue while the local computer is offline, but availability, lifetime, credentials, and network access depend on the service and plan.

Use cloud sessions for work that is allowed to leave the local machine and that the cloud environment can access. Review repository, secret, and network requirements before starting.

### Remote work

VS Code supports SSH, dev tunnels, remote containers, and remote environments. Session continuity and tool support depend on the harness and destination.

Where model processing occurs and where tools run are separate decisions. An agent can execute tools on a remote host while sending prompts to a hosted model.

---

## Workflow Examples

### Debug a failing test

```text
Inspect the failing test for this behavior change.
Identify the smallest likely root cause, add or update the affected test,
then implement the fix. Do not modify unrelated files.
Run only the test command needed to verify the change.
Report what remains unverified.
```

### Refactor across files

```text
Plan the refactor before editing.
List the affected files and public API changes.
Preserve existing behavior, update tests, and run the relevant test suite.
Stop and ask if the public API must change.
```

### Review a change

```text
Review the current unstaged changes for correctness and missing tests.
Do not edit files.
Return only actionable findings with file paths and line references.
Explain the impact of each finding.
```

### Work with this repository

Before implementation, state the relevant npm and Angular commands. For this project:

- Inspect `package.json` before choosing scripts.
- Run the smallest test file or suite covering the behavior.
- Use project instructions from [.github/copilot-instructions.md](../.github/copilot-instructions.md).
- Check `git diff` and undo or revise unintended changes before completion.

---

## Approvals and Safety

Agent tools are powerful. Configure approval levels and review them:

- Preview proposed file edits before accepting them.
- Inspect terminal commands before approving them.
- Prefer explicit approval for destructive, privileged, networked, or production commands.
- Review MCP startup and tool calls.
- Stop a running request instead of waiting if it is moving in the wrong direction.
- Restore a checkpoint or worktree for edits that should be undone.

Checkpoints do not reverse external effects such as a deployment, database mutation, message, or purchase.

For destructive operations, require user confirmation and tests rather than assuming an agent's "safe" label means the operation is safe.

---

## Privacy and Security

Before sending code or prompts, consider:

- Whether the project contains secrets or confidential data
- Whether data-handling or telemetry policies apply
- Whether the organization approves the selected model and harness
- Whether the MCP server can access production systems
- Whether logs or tool output are retained outside the workspace

### Safe practices

- Use environment variables or secret managers for credentials.
- Review `.gitignore` and never commit secrets.
- Keep generated secrets out of prompt text and chat transcripts.
- Treat model output as untrusted code.
- Review dependency changes and security findings.
- Run lint, test, build, secret scanning, and code scanning.
- Redact screenshots and logs before adding them as context.
- Review public-code matching or product-improvement settings for the Copilot account.

VS Code telemetry settings are separate from GitHub and model-provider data handling. Read the current provider terms and organization policy before working with regulated or confidential data.

---

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Copilot sign-in fails | Account, Copilot seat, enterprise policy, and network restrictions |
| Chat has no model or tools | Workspace Trust, selected harness, plan, and organization policy |
| Agent does not follow project rules | Instruction discovery, harness compatibility, and a new chat session |
| Agent has unexpected tool behavior | Tool permissions and MCP server configuration |
| MCP server is missing | Server startup, trust approval, authentication, and extension availability |
| Results ignore repository patterns | Add relevant files, `#codebase`, instructions, or an example file |
| Output is slow or limited | Model choice, context size, service usage, and credit allowance |
| Changes are wrong or unrelated | Stop the agent, review the diff, and refine one specific requirement |

For detailed agent debugging, use the Agent Debug Logs or Chat Debug view in the VS Code command palette when available.

---

## Official Resources

For current features and exact availability, use these official sources:

- [Build with AI in VS Code](https://code.visualstudio.com/docs/agents/overview)
- [Set up GitHub Copilot in VS Code](https://code.visualstudio.com/docs/setup/copilot)
- [Work with Chat](https://code.visualstudio.com/docs/chat/chat-overview)
- [Agent modes and custom agents](https://code.visualstudio.com/docs/agent-customization/custom-agents)
- [Custom instructions](https://code.visualstudio.com/docs/agent-customization/custom-instructions)
- [MCP servers](https://code.visualstudio.com/docs/agent-customization/mcp-servers)
- [GitHub Copilot plans](https://docs.github.com/en/copilot/get-started/plans)
- [GitHub Copilot billing and usage](https://docs.github.com/en/copilot/concepts/billing-and-usage)
- [GitHub Copilot Trust Center](https://resources.github.com/copilot-trust-center/)

---

**Document status:** Updated for the current VS Code agent and customization experience.
