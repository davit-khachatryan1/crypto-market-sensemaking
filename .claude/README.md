# Shared Claude Assets

This folder contains project-local Claude helpers. Commit these files so another developer can clone the repo and use the same commands, agents, skills, and rules.

## What's Included

- `../CLAUDE.md`: project rules and architecture context loaded by Claude Code.
- `.claude/commands/`: slash-command prompts for common project workflows.
- `.claude/agents/`: focused agent definitions for review and documentation work.
- `.claude/skills/`: reusable project skills with concrete instructions for this app.
- `.claude/launch.json`: local dev-server launch config.

## How Another Developer Uses This

1. Clone the project.
2. Open the repo root in Claude Code.
3. Run:

```bash
npm install
cp .env.example .env
npm run dev
```

4. Use the project commands from `.claude/commands` by name in Claude Code, for example `/market-review`, `/resilience-check`, or `/docs-refresh`.

If their Claude Code version does not automatically expose project commands, they can still open the markdown files and paste the command prompt into Claude.

Available project skills:

- `code-reviewer`: strict project-specific code review.
- `performance-optimizer`: rendering, network, bundle, and data-processing optimization review.
- `coingecko-data-layer`: CoinGecko/env/query/fallback changes.
- `market-ui-review`: table, movers, drawer, search, filter, and watchlist changes.
- `resilience-state-testing`: loading, hard error, stale data, and mock fallback checks.

## Maintenance

When project behavior changes, update:

- `CLAUDE.md` for shared rules.
- Relevant files under `.claude/skills/` for reusable workflows.
- `README.md`, `DECISIONS.md`, and `AI_USAGE.md` for human reviewers.
