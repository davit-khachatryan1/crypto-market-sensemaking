# AI Usage

I used Claude Code (claude-sonnet-4-6) via the Claude desktop app. I used it as an implementation and review assistant while building the React/Vite app, then used it again to help produce these reviewer-facing docs from the actual repository files.

## Where I Used AI

**Scaffolding:** I used AI to move from the default Vite React/TypeScript starter toward the app structure in [src/App.tsx](/src/App.tsx): a header, toolbar, movers strip, market table, detail drawer, and explicit loading/error states. The generated structure was kept, but I changed the final layout to be table-first instead of a marketing-style dashboard.

**Data layer:** I used AI to draft the CoinGecko client in [src/api/coinGecko.ts](/src/api/coinGecko.ts) and the React Query wrapper in [src/hooks/useCoinMarkets.ts](/src/hooks/useCoinMarkets.ts). I accepted the endpoint choice and the typed `ApiError` approach, then tightened the fallback behavior so mock data is only used for first-load HTTP `429` rate limits. I did not keep the broader "mock on any error" behavior because it could hide real network or parsing failures.

**UI components:** I used AI to draft components for search, segmented filters, the virtualized table, movers strip, sparklines, and the drawer. I kept the TanStack Table/TanStack Virtual approach in [src/components/MarketTable.tsx](/src/components/MarketTable.tsx), but adjusted details such as fixed row height, horizontal table scrolling, keyboard row activation, watchlist stars, and URL-synced sort/filter/search. I also kept the raw SVG sparkline approach in [src/components/Sparkline.tsx](/src/components/Sparkline.tsx), while simplifying it to a small normalized path renderer instead of adding a full charting package.

**Resilience states:** I used AI to help separate loading, hard error, stale data, and mock-data states. I accepted the explicit state flags in [src/hooks/useCoinMarkets.ts](/src/hooks/useCoinMarkets.ts), then changed the UI copy and banners so a reviewer can tell whether they are seeing live data, cached live data, or bundled sample data.

**Docs:** I used AI to inspect the repo and write [README.md](/README.md), [DECISIONS.md](/DECISIONS.md), and this file. I reviewed the generated docs against the source files, especially [src/api/coinGecko.ts](/src/api/coinGecko.ts), [src/hooks/useCoinMarkets.ts](/src/hooks/useCoinMarkets.ts), and [src/components/MarketTable.tsx](/src/components/MarketTable.tsx), because the previous decisions doc had a stale claim about mock fallback behavior.

**Developer tooling:** I used AI to create two reusable Claude Code slash commands saved to `~/.claude/commands/`: `/code-review` (audits a file or directory for correctness bugs, security issues, and TypeScript gaps, grouped by severity) and `/optimize` (audits a component for React rendering cost, bundle size, and runtime performance, ranked by impact). These are not part of the app bundle — they are local developer workflow tools that run inside Claude Code during development.

## What I Accepted, Changed, Or Rejected

- Accepted: React Query for server state and Zustand for UI state. The separation maps cleanly to this app: CoinGecko data is remote/cached/refetched, while search, sort, filter, selected coin, and watchlist are client interaction state.
- Changed: The mock fallback policy. An earlier AI-assisted version described mock data as the fallback for any API failure. I changed the implementation and docs so mock data is only shown for first-load HTTP `429`, while network/parse/non-429 first-load failures show the hard error state.
- Changed: The movement visualization hierarchy. I kept small sparklines and percentage columns, but emphasized the table and movers strip instead of building one large dashboard chart as the primary view.
- Rejected: Adding a heavy charting library for sparklines. The app only needs compact, non-interactive trend marks, so raw SVG in [src/components/Sparkline.tsx](/src/components/Sparkline.tsx) was simpler and easier to control.
- Rejected: Persisting every UI state value. I persisted only the watchlist in localStorage and used URL parameters for search/sort/filter, because restoring an open drawer on reload felt less useful than restoring shareable list state.

## Verification

I verified the final code with:

```bash
npm run build
npm run lint
```

Both commands passed after the env configuration pass. The production build produced `dist/index.html`, `dist/assets/index-CsCRKrYM.css`, and `dist/assets/index-CsOj3L5k.js`.

I also manually tested these browser flows:

- Loaded the dev server with `npm run dev` and confirmed live CoinGecko data rendered in the table.
- Searched by coin name and symbol, then cleared the search.
- Switched between All, Top Gainers, Top Losers, and Watchlist filters.
- Sorted rank, price, 1h %, 24h %, 7d %, market cap, and volume columns.
- Added and removed coins from the watchlist, then refreshed to confirm the watchlist persisted.
- Opened the detail drawer from a table row and a movers card, then closed it with the close button, backdrop, and Escape key.
- Used the refresh button and confirmed the header moved between updating and live states.
- Tested the rate-limit/sample-data state by temporarily adding a module-level `?mock429=1` URL flag in `coinGecko.ts` that threw a rate-limit error on first load, confirming the sample-data banner appeared and all 25 mock coins rendered.
- Tested the hard-error state using Chrome DevTools Network → Offline before page load, confirming the retry screen appeared; tested stale-data state by loading live data, then switching to Offline and clicking Refresh, confirming the stale banner appeared while the last successful data remained visible.
