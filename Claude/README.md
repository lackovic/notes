# Introduction to Claude

Claude is Anthropic's AI model. You'll run into it in two shapes: Claude Chat, a browser-based conversation tool, and Claude Code, a command-line tool that works directly in your terminal and your repo.

Claude Code counts as what's sometimes called a harness: the layer that wraps a model, decides how it reads your repo, and manages how it calls tools. The model matters, but the harness shapes how well that model performs on real work.

Two harnesses running the identical model can differ wildly on pass rate, cost, and speed. [FrontierHarness](https://frontierharness.org/) benchmarks this directly. It runs nine harnesses (Codex, Claude Code, DSH Creator, Pi, and others) on the same model, same tasks, same fresh checkpoint, and measures pass rate, cost per task, and median runtime.

<!-- Generated with [DocToc](https://github.com/thlorenz/doctoc) -->
<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents**

- [Choosing the right model](#choosing-the-right-model)
- [Claude Chat](#claude-chat)
- [Claude Code](#claude-code)
  - [Configuration](#configuration)
    - [Put each instruction where it works](#put-each-instruction-where-it-works)
    - [Audit instruction files](#audit-instruction-files)
    - [Make Claude sound more human](#make-claude-sound-more-human)
    - [Run noisy skills in a subagent](#run-noisy-skills-in-a-subagent)
    - [Share MCP servers with your team](#share-mcp-servers-with-your-team)
  - [Workflow](#workflow)
    - [Naming and color-coding sessions](#naming-and-color-coding-sessions)
    - [Keep long sessions accurate](#keep-long-sessions-accurate)
    - [Review code in a fresh context](#review-code-in-a-fresh-context)
    - [Run Claude Code in CI](#run-claude-code-in-ci)
  - [Third-party tools](#third-party-tools)
    - [Context7](#context7)
    - [Herdr](#herdr)
    - [Hunk](#hunk)
- [Building on the Claude API](#building-on-the-claude-api)
- [Studying for a certification with Claude](#studying-for-a-certification-with-claude)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

## Choosing the right model

This is about which model runs (Haiku, Sonnet, Opus, and Fable), not which tool runs it. A strong harness running Sonnet can beat a weak one running Opus, so don't assume the biggest model wins by default.

- **Haiku** is fastest and cheapest, good for small mechanical work like renames, syntax questions, formatting fixes, log parsing, quick lookups, and short summaries. It's not built for multi-file agentic tasks.

- **Sonnet** suits lighter, well-scoped tasks: a bug you can already describe, tests for one class, a small refactoring.

- **Opus** is the default in Claude Code on most plans and the recommended starting point for most coding and multi-step work. If you're not sure which model to pick, pick Opus.

- **Fable** is for the hardest and longest tasks, the ones that don't fit in a single sitting.

Source: https://code.claude.com/docs/en/model-config

## Claude Chat

Claude Chat runs at claude.ai. Use it for brainstorming, writing documentation, or talking through a problem before you touch any code.

## Claude Code

Claude Code lives in your terminal and handles multi-step work: refactoring, debugging, feature implementation, anything that needs several passes through a codebase rather than a single answer.

Install it by following the official guide at https://code.claude.com/docs/en/overview.

Once it's installed, you can extend what it can see and do, for example you can connect it to GitHub so it can read and modify repos. Install the GitHub CLI (https://cli.github.com/) and run `gh auth login`.

### Configuration

#### Put each instruction where it works

Not everything belongs in `CLAUDE.md`. Claude treats it as context, so it can still miss a rule, and every line takes up space in every session.

| What you have | Where it goes |
| --- | --- |
| A convention for the whole project | `CLAUDE.md` in the repo. `~/.claude/CLAUDE.md` applies only to you |
| A convention for some files | A file in `.claude/rules/` with `paths` in its frontmatter |
| A long procedure you need now and then | A skill |
| Something Claude must never do | A deny rule in the settings, or a `PreToolUse` hook |
| Something that must happen every time | A hook, such as a `PostToolUse` hook that runs the formatter after each edit |

A rule with `paths` loads only when Claude reads or edits a matching file. This one loads only for test classes:

```markdown
---
paths:
  - "**/*Test.java"
---

Write assertions with AssertJ (`assertThat(...)`), not with JUnit's `assertEquals`.
```

Three traps:

- Splitting `CLAUDE.md` with `@` imports doesn't save context, because the imported files load with it.
- A `PostToolUse` hook can't prevent anything: the tool has already run.
- A deny rule like `Read(./secrets/**)` doesn't stop a Bash command that reads those files without naming them, such as `grep -r`.

Sources: https://code.claude.com/docs/en/memory and https://code.claude.com/docs/en/permissions

#### Audit instruction files

Run `/doctor prompt-audit` in a Claude Code session to check instruction files for outdated or conflicting content. Claude looks for issues such as instructions written for older models, references to files or commands that no longer exist, and contradictory instructions across files.

The audit reports findings and proposed edits. It does not modify any files until you ask Claude to apply the changes.

By default, the audit covers `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`, and the rules, skills, commands, subagents, and output styles under `.claude/` and `~/.claude/`. To audit only a specific file or directory, pass its path:

```text
/doctor prompt-audit .claude/skills/deploy
```

The audit uses the bundled `/claude-api` skill. It is unavailable when that skill is disabled in `skillOverrides` or with `disableBundledSkills`. It requires Claude Code v2.1.283 or later.

Source: https://code.claude.com/docs/en/memory#audit-your-instruction-files

#### Make Claude sound more human

Claude's default writing style has tells: it reaches for the same handful of words and sentence patterns often enough that people notice. You can override this with custom instructions, either in your project's `CLAUDE.md` or under Instructions for Claude in your claude.ai settings.

The details, banned words, banned phrases, and the voice and structure rules to follow, live in [`./CLAUDE.md`](./CLAUDE.md) rather than here, since you'll want to extend the list with whatever words Claude reaches for that you personally wouldn't use.

Source: https://willfrancis.com/how-to-stop-claude-writing-like-an-ai/

#### Run noisy skills in a subagent

If a skill prints a lot of output, add `context: fork` to its frontmatter. It runs in a subagent, and only the result comes back to your conversation. The subagent doesn't see your conversation, so the skill has to contain everything it needs.

`allowed-tools` doesn't limit a skill, it only lets it use those tools without asking you. To block tools, use `disallowed-tools`.

Source: https://code.claude.com/docs/en/skills

#### Share MCP servers with your team

`claude mcp add` saves a server only for you, in the current project. Add `--scope user` to have it in all your projects, or `--scope project` to write it to `.mcp.json`, which you commit for the whole team. Keep tokens out of that file by referencing an environment variable:

```json
{
  "mcpServers": {
    "issue-tracker": {
      "type": "http",
      "url": "https://example.com/mcp",
      "headers": { "Authorization": "Bearer ${ISSUE_TRACKER_TOKEN}" }
    }
  }
}
```

Source: https://code.claude.com/docs/en/mcp

### Workflow

#### Naming and color-coding sessions

By default, a Claude Code session gets an auto-generated name (or none) and no color. That's fine with one session open. It stops being fine once you've got five terminal tabs running Claude Code and every `/resume` list looks like a wall of timestamps.

A small shell function fixes this. It lives in [`./.bashrc_personal`](./.bashrc_personal). Source it from your shell profile:

```bash
# in ~/.bashrc or ~/.zshrc
source /path/to/.bashrc_personal
```

Reload your shell with `source ~/.bashrc`. Every new session then gets a name like `repo-sep26-1349` plus a random prompt-bar color. Manually named sessions (`claude -n pippo`) still work as before. After you have given enough context to Claude, just type `/rename` and hit Enter and Claude will rename the session to something more meaningful.

The name makes sessions identifiable in `/resume`, in cross-session messaging (`/list-agents`), and in tools like Herdr's sidebar. The color gives you a peripheral cue across tabs, so you notice before you paste a command into the wrong session.

#### Keep long sessions accurate

When Claude contradicts itself, or describes typical patterns instead of the classes it found earlier, its context is too full. Run `/context` to see what's filling it, then:

- ask Claude to write its key findings to a file, which survives anything that happens to the session
- run `/compact`, with instructions on what to keep
- ask for the Explore subagent when a search will read a lot of files, so only its summary comes back

When you come back to a session later, resume it if what it read is still true, and tell it which files changed. If most of it is stale, start a new session from a summary.

To try two approaches from the same starting point, use `/branch`, or `--fork-session` when you resume. Don't resume one session in two terminals: both write to the same transcript, and messages can go missing.

Source: https://code.claude.com/docs/en/sessions

#### Review code in a fresh context

The session that wrote the code is a poor reviewer, because it still has the reasoning that led to the bugs. Run `/code-review`, which reviews the diff in a subagent that hasn't seen your conversation, or start a new session.

Source: https://code.claude.com/docs/en/best-practices

#### Run Claude Code in CI

`claude -p` runs without interaction. Ask for JSON that matches a schema instead of parsing text, and set limits so a run can't go on forever:

```bash
git diff origin/main | claude -p "Review this diff for bugs" \
  --output-format json \
  --json-schema "$(cat review-schema.json)" \
  --max-turns 20 \
  --max-budget-usd 2 > review.json

jq '.structured_output' review.json
```

There's no turn limit by default. The budget is based on an estimate, so the bill can differ a little.

Source: https://code.claude.com/docs/en/headless

### Third-party tools

#### Context7

Context7 is an MCP server that pulls current, version-specific documentation straight into Claude Code's context. Without it, Claude falls back on whatever it learned during training, which goes stale and occasionally invents APIs that don't exist. Point Context7 at a library and it fetches the real docs on demand instead, which cuts down on hallucinated method names when you're working against a framework that's moved past the model's training cutoff.

Install instructions: https://context7.com/install.
    
#### Herdr

Herdr keeps your agent's terminal sessions alive on a machine, so the work survives closing your laptop, losing network, or a restart. It doesn't wrap Claude Code, it just owns the terminal so you can detach and reattach from anywhere. 

For more information on Herdr, visit: https://herdr.dev.

After installing Herdr, hook it up to Claude Code with:

```bash
herdr integration install claude
npx skills add herdrdev/herdr --skill herdr -g
```

By default, Herdr's sidebar labels each agent pane with its working directory. That's fine with one or two panes, but once you've got five or ten running across different workspaces, every entry looks the same and you have to switch into each pane just to remember what it's doing. Showing the session name instead fixes that: you can tell one agent from another at a glance, without opening either pane. 

Set it up by adding the following to your `~/.config/herdr/config.toml`:

```toml
[ui.sidebar.agents]
row_gap = 1
rows = [
  ["state_icon", { token = "terminal_title_stripped", bold = true }],
]
```

Apply it without restarting with `herdr server reload-config`.

#### Hunk

Hunk is a terminal diff viewer built for reviewing agent-authored changesets: one continuous stream across every changed file, the agent's own reasoning rendered next to the hunk it explains, and a watch mode that updates as the agent keeps working. It drops in as a pager or difftool for Git, Jujutsu, and Sapling.

For installation and usage instructions, visit: https://hunk.dev.

## Building on the Claude API

Start with the simplest thing that works, often a single call with a good prompt. Use a workflow when you know the steps in advance, and an agent only when the model has to work them out.

- By default the API remembers nothing between requests, so send the whole conversation every time. Prompt caching makes that cheaper.
- When Claude picks the wrong tool, fix the tool's description first. Say what it does, when to use it and what it returns, in at least three or four sentences.
- If a rule must never be broken, such as a refund limit, enforce it in your code. A prompt works most of the time, not every time.
- To get JSON, send your schema in `output_config.format`. Older guides force a tool with `tool_choice`, which returns an error on the current Opus, Sonnet and Fable models.
- A schema guarantees the format, not the facts. Let a field be `null` when the input may not have the value, or the model may invent one.
- Don't trust a model that says it's 90% sure until you've checked, on data with known answers, how often it's right at 90%.
- If nobody is waiting for the result, the Message Batches API costs half as much. Most batches finish within an hour, and a batch expires after 24.

Sources:

- https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools
- https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- https://platform.claude.com/docs/en/build-with-claude/batch-processing
- https://www.anthropic.com/engineering/building-effective-agents

## Studying for a certification with Claude

I passed [Claude Certified Architect - Foundations](https://www.credly.com/badges/7e7cde8f-538e-48cc-a3ee-eff01ca0fc20) in December 2026, and this is what worked:

1. Ask Claude to assess your level on each exam topic, then to build a study plan from that and the hours you have.
2. When you fall behind, tell it what you've done and how much time is left, and get a new plan.
3. Give it the official exam guide and ask for timed practice questions with several plausible answers, then go through every mistake.
4. When two answers both look right, ask whether the same problem could still happen after that fix. If it could, pick the other one.
