# GitHub Copilot Support for z-control IONIC Setup

This repository uses GitHub Copilot customizations to keep implementation, documentation, testing, review, and commit
work consistent across the z-control frontend template.

For general VS Code behavior, model selection, context mentions, approvals, MCP servers, and privacy guidance, use
[GitHub-Copilot-in-VSCode.md](./GitHub-Copilot-in-VSCode.md).

## Repository Customizations

The repository currently uses these customization locations:

| Location | Purpose |
| --- | --- |
| [`.github/copilot-instructions.md`](../.github/copilot-instructions.md) | Repository-wide conventions |
| [Documentation instructions](../.github/instructions/copilot-documentation.instructions.md) | Documentation rules |
| [`.github/agents/code-reviewer.agent.md`](../.github/agents/code-reviewer.agent.md) | Read-only code review |

Keep repository-wide conventions in `copilot-instructions.md`. Add path-specific rules only when they apply to a clearly
bounded file pattern. Store a recurring role in `agents/` and link it to the shared repository instructions instead of
duplicating those instructions.

## How the Files Work Together

VS Code loads custom instructions and agents only when they are available for the selected VS Code and Copilot release.
Harness support and discovery can vary, so verify the active chat session if a customization is not applied.

The repository instructions define the team baseline:

- Angular 20 standalone components and `bootstrapApplication`
- Ionic 8 and strict TypeScript
- `inject()` and `ApplicationConfig` provider patterns
- RxJS state and lifecycle handling
- Firebase, Ionic Storage, localization, connectivity, and native platform boundaries
- Separate frontend and backend ownership
- Conventional Commit message structure
- Focused tests and validation commands

The documentation instructions add rules for files under `docs/`:

- Keep Markdown factual and in present tense.
- Verify npm and build commands against `package.json`.
- Separate browser, native, emulator, staging, and production behavior.
- Preserve environment and credential privacy.
- Update `docs/README.md` when adding or moving a guide.
- Do not document generated environment files or secrets.

The code-reviewer agent checks the unstaged or otherwise supplied diff for correctness, maintainability, security,
browser/native regressions, generated files, missing tests, and project convention violations. It is read-only and
does not edit files or run destructive commands.

## Instruction Scope

Use the smallest scope that expresses the rule.

### Repository-wide instructions

Use [`.github/copilot-instructions.md`](../.github/copilot-instructions.md) for standards that apply across the entire
workspace.

Examples:

- Architecture and source layout
- Strict TypeScript conventions
- Firebase emulator safety
- Storage initialization
- Testing and build commands
- Commit message format
- Sensitive-file handling

### Path-specific instructions

Use `.github/instructions/*.instructions.md` for rules that apply only to matching files.

The existing documentation instruction uses `applyTo: "docs/**/*.md"` so its Markdown rules do not affect source code.

### Custom agents

Use `.github/agents/*.agent.md` for recurring review or implementation roles that need a stable description and tool
set.

Keep shared repository rules in `.github/copilot-instructions.md`. Agent instructions should define the role-specific
focus, communication style, and tool restrictions.

### Prompt files

Prompt files belong in `.github/prompts/*.prompt.md` when a task should be triggered manually.

Suitable repository prompts include:

- Generate a staged commit message
- Summarize an implementation for a pull request
- Prepare Android release notes
- Review the unstaged diff
- Document a dependency update

A prompt is a task workflow, not a replacement for always-on repository instructions.

## Project-Specific Review Areas

Review changes for these repository boundaries:

- Angular standalone components and route-level lazy loading
- `inject()` and `ApplicationConfig` rather than root `AppModule` provider patterns
- `LocalStorageService` instead of direct storage access
- `Storage.create()` before the first read or write
- Firebase initialization and emulator guards in `app.config.ts`
- No emulator connections in production/native builds
- English and German localization for user-visible strings
- Browser and native behavior for connectivity, status bars, safe areas, navigation, and authentication
- Focused Karma/Jasmine tests for changed behavior
- `package-lock.json` for dependency manifest changes
- No `.env`, `.env.local`, generated environment files, keystores, signing properties, or credentials
- No generated `www/` or Android web assets edited by hand
- Backend implementation and backend tests remain in the separate
  [z-control Backend Functions](https://github.com/zoechbauer/z-control-backend-functions) repository

## Commit Messages

Repository commits generated with Copilot follow `.github/copilot-instructions.md`.

Use Conventional Commit structure:

```text
<type>[optional scope]: <imperative summary>

- <changed behavior or implemented improvement>
- <second change>
- <validation result>
```

Rules:

- Use a lowercase type such as `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `perf`, `build`, or `ci`.
- Keep the subject concise and without a trailing period.
- Describe observable outcomes, not implementation details alone.
- Include only verified test or build results.
- Do not create a commit unless the user explicitly asks.
- Preserve existing user-authored changes.

## Context for a New Chat

Copilot does not need to receive the complete instruction file for every request. Add relevant context explicitly
when it would otherwise be unavailable.

Useful chat references:

- `#file:.github/copilot-instructions.md`
- `#file:.github/instructions/copilot-documentation.instructions.md`
- `#file:package.json`
- `#file:src/app/app.config.ts`
- `#file:src/app/services/local-storage.service.ts`
- The specific source, test, or documentation file under review

For a commit-message request, use a prompt that includes:

```text
Generate only a commit message for the staged changes.
Read .github/copilot-instructions.md and follow its Commit messages section.
Use git diff --cached as the source of truth.
Do not create a commit or modify files.
Include validation results only if they are verified.
Do not invent a test or coverage count.
Return only the commit message.
```

## Validation Checklist

Before relying on generated changes:

1. Inspect `git diff` or `git diff --cached`.
2. Run the smallest relevant focused spec for behavior changes.
3. Run `npm run lint` for TypeScript or template changes.
4. Run `npm run build` for frontend or environment changes.
5. Run `npx cap sync android` for web asset or Capacitor plugin changes.
6. Verify browser and native behavior for platform-sensitive code.
7. Confirm that no secrets or generated environment files are included.
8. Update `docs/README.md` and directly related documentation when the guide index or behavior changes.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Repository rules are ignored | Open a new chat and explicitly reference the relevant instruction file |
| A custom agent is missing | Check `.github/agents/`, the VS Code release, selected harness, and organization policy |
| A documentation instruction is not applied | Verify the `applyTo` pattern and that the file is under `docs/` |
| A commit message ignores repository format | Reference the commit-message section and require `git diff --cached` |
| Generated output includes unrelated changes | Stop the agent, review the diff, and narrow the next request |
| Local tools or MCP servers are unavailable | Review Workspace Trust and server configuration |
| A generated command is wrong | Verify it against `package.json` or the named external repository |

---

**Related guides**

- [GitHub Copilot in VS Code](./GitHub-Copilot-in-VSCode.md)
- [Documentation overview](./README.md)
- [Repository-wide AI instructions](../.github/copilot-instructions.md)
- [Documentation-specific AI instructions](../.github/instructions/copilot-documentation.instructions.md)
