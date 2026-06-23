# Claude Project Guide

This file is committed with the repo so Claude Code can apply the same project context for every developer who opens the project.

## Project Summary

This is a Vite + React + TypeScript crypto market scanner. It uses CoinGecko's `/coins/markets` endpoint, TanStack Query for remote market data, TanStack Table and TanStack Virtual for the market table, Zustand for UI state, and raw SVG sparklines for movement visualization.

Important files:

- `src/api/coinGecko.ts`: builds and executes the CoinGecko request.
- `src/config/env.ts`: reads Vite env variables and provides defaults.
- `src/hooks/useCoinMarkets.ts`: owns React Query state, retry policy, mock fallback, and stale-data behavior.
- `src/store/marketStore.ts`: owns search, sort, filter, watchlist, and selected coin state.
- `src/components/MarketTable.tsx`: primary table, sorting, virtualization, watchlist star, row selection.
- `src/components/MoversStrip.tsx`: 24h gainers/losers strip.
- `src/components/DetailDrawer.tsx`: selected coin details.
- `README.md`, `DECISIONS.md`, and `AI_USAGE.md`: reviewer-facing project documentation.

## Commands To Run

Use these before finishing code changes:

```bash
npm run build
npm run lint
```

Use this for local development:

```bash
npm install
cp .env.example .env
npm run dev
```

## Rules For Changes

- Keep the app table-first. Do not replace the market table with a card grid or a single-chart dashboard unless the assignment changes.
- Keep CoinGecko config in `src/config/env.ts` and `.env.example`; do not reintroduce hard-coded endpoint settings in components.
- Do not put secrets in Vite env variables. `VITE_` values are public browser config.
- Preserve the current fallback policy: first-load HTTP 429 uses bundled mock data, first-load non-429 failures show the hard error state, and background failures keep stale live data with a banner.
- Keep watchlist persistence local under `crypto-watchlist` unless a backend/auth feature is explicitly requested.
- Prefer small, focused edits. Avoid broad refactors that are not needed for the requested behavior.
- If docs mention runtime behavior, verify it against the source files before editing.

## UI Conventions

- Market movement should remain scannable through aligned numeric columns, 7-day sparklines, and the movers strip.
- Use tabular numeric styling for prices, percentages, volume, and supply values.
- Keep mobile behavior honest: the table horizontally scrolls today; do not claim a mobile card layout exists.
- Avoid decorative UI that reduces data density.
- Preserve accessible labels and keyboard activation for sortable headers, rows, buttons, and drawer controls.

## Verification Notes

When validating resilience states, check:

- Initial loading renders `SkeletonTable`.
- First-load HTTP 429 renders the 25-coin mock dataset and the sample-data banner.
- First-load network/non-429 failures render `ErrorState`.
- Background refetch failure keeps prior live data and renders `StaleBanner`.
