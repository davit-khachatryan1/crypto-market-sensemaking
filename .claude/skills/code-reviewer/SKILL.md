# Code Reviewer

Use this skill when reviewing changes in this crypto market app for bugs, regressions, maintainability issues, security/privacy mistakes, and missing verification.

## Review Stance

Act as a strict but practical reviewer. Findings come first. Do not summarize before listing concrete issues. If there are no issues, say that clearly and mention remaining test or manual-verification risk.

Order findings by severity:

- `P0`: breaks the app, corrupts data, or creates a severe security/privacy issue.
- `P1`: likely user-facing bug, broken core workflow, incorrect market data, or dangerous fallback behavior.
- `P2`: maintainability, accessibility, edge-case, or medium-risk correctness issue.
- `P3`: polish, docs mismatch, or low-risk cleanup.

Every finding should include:

- File path and line reference when possible.
- What is wrong.
- Why it matters for this app.
- A concrete fix direction.

## Project-Specific Review Priorities

Check these areas first:

- CoinGecko request construction in `src/api/coinGecko.ts`.
- Vite env usage in `src/config/env.ts`, `src/vite-env.d.ts`, and `.env.example`.
- React Query behavior in `src/hooks/useCoinMarkets.ts`.
- Fallback behavior: first-load HTTP 429 uses mock data; first-load non-429 failures show hard error; background failures show stale data.
- Table behavior in `src/components/MarketTable.tsx`: sorting, filtering, search, virtualization, row click, watchlist star, keyboard behavior.
- Drawer behavior in `src/components/DetailDrawer.tsx`: selected coin, close actions, watchlist sync.
- URL sync in `src/hooks/useUrlSync.ts`: `q`, `sort`, `dir`, and `filter`.
- Documentation claims in `README.md`, `DECISIONS.md`, and `AI_USAGE.md` if behavior changed.

## Security And Privacy Checks

- Do not allow private API keys or secrets in `VITE_` env variables.
- Do not add browser storage for sensitive data. The current watchlist is non-sensitive and stored under `crypto-watchlist`.
- Avoid logging full API responses or user behavior to the console in production code.
- Treat CoinGecko responses as untrusted shape-wise; keep parse/shape handling explicit.

## Accessibility Checks

- Sortable headers should be keyboard reachable and expose sort state where practical.
- Row selection should be keyboard reachable.
- Icon-only buttons need labels.
- Drawer should remain closable with Escape, close button, and backdrop.
- Focus styling should be intentional and not visually disruptive.

## Output Format

Use this structure:

```md
## Findings

- [P1] Title
  File: `path/to/file.tsx:123`
  Problem: ...
  Impact: ...
  Fix: ...

## Open Questions

- ...

## Verification

- Commands run or recommended.
- Manual flows that still need checking.
```

## Verification Commands

Run or recommend:

```bash
npm run build
npm run lint
```

For UI changes, also manually verify search, sorting, filters, watchlist persistence, drawer open/close, and refresh/stale behavior.
