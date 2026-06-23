# Docs Refresh

Refresh reviewer-facing documentation after code changes.

Update only what is needed in:

- `README.md`
- `DECISIONS.md`
- `AI_USAGE.md`
- `.env.example`
- `.claude/README.md`
- `CLAUDE.md`

Before editing, verify claims against source files. Pay special attention to:

- Exact install/dev/build/lint commands from `package.json`.
- Exact CoinGecko endpoint and env keys from `src/config/env.ts` and `src/api/coinGecko.ts`.
- Mock fallback behavior from `src/hooks/useCoinMarkets.ts`.
- Known limitations such as CoinGecko rate limits, 250-coin page cap, 7-day sparkline history, local-only watchlist, no auth, and no websocket live ticks.

Keep docs specific and concrete. Do not add placeholders unless the value truly depends on private developer knowledge.
