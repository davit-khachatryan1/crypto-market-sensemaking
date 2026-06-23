# Performance Optimizer

Use this skill when optimizing runtime performance, rendering behavior, bundle size, or data-processing cost in this crypto market app.

## Optimization Goal

Keep the app fast while preserving the table-first market-scanning workflow. Optimize only where there is a real rendering, network, memory, or bundle-size reason. Avoid clever refactors that make the code harder to understand without measurable benefit.

## Current Performance Architecture

- `src/components/MarketTable.tsx` uses TanStack Virtual so only visible rows plus overscan render.
- `src/components/MarketTable.tsx` uses `useMemo` for filtering/sorting derived rows.
- `src/hooks/useDebounce.ts` delays search derivation by 250ms.
- `src/components/Sparkline.tsx` memoizes the SVG sparkline and downsamples small sparklines to at most 80 points.
- `src/store/marketStore.ts` uses Zustand selectors so components can subscribe to specific state slices.
- `src/hooks/useCoinMarkets.ts` polls every 60 seconds by default and avoids focus-triggered refetch bursts.

## What To Inspect

Start with:

- `src/components/MarketTable.tsx`
- `src/components/Sparkline.tsx`
- `src/components/MoversStrip.tsx`
- `src/components/DetailDrawer.tsx`
- `src/store/marketStore.ts`
- `src/hooks/useCoinMarkets.ts`
- `src/hooks/useDebounce.ts`
- `src/config/env.ts`
- `package.json`

## Optimization Checklist

Rendering:

- Confirm expensive derived arrays are memoized with correct dependencies.
- Confirm table rows are virtualized and fixed-height assumptions still hold.
- Avoid creating unnecessary objects/functions inside hot row render paths.
- Avoid forcing sparkline recalculation on hover, focus, or unrelated store changes.
- Keep Zustand selectors sliced; avoid subscribing a component to the whole store unless necessary.

Data processing:

- Sorting and filtering 250 rows is acceptable on the main thread.
- Do not add web workers for this dataset size unless the dataset expands substantially.
- Do not add server-side pagination unless the product changes beyond one top-250 CoinGecko page.

Network:

- Keep polling conservative. The default 60-second interval respects CoinGecko free-tier constraints better than aggressive refetching.
- Do not enable `refetchOnWindowFocus` unless there is a product reason and rate-limit impact is considered.
- Do not retry HTTP 429 responses.

Bundle:

- Avoid adding large charting libraries for small non-interactive sparklines.
- Prefer existing TanStack and React APIs over adding another data-grid package.
- Before adding dependencies, explain bundle/runtime value and alternatives.

## Deliberately Not Worth Optimizing Today

These are usually not worth changing for the current app size:

- Web workers for search/sort/filter over 250 rows.
- IndexedDB or normalized entity caches for one list endpoint.
- Websocket architecture unless live tick data becomes a requirement.
- Heavy chart libraries for compact sparklines.
- Server-rendering just for this authenticated-free, client-only market scanner.

## Output Format

Use this structure:

```md
## Highest-Impact Opportunities

- [Impact: high/medium/low] Title
  File: `path/to/file.tsx:123`
  Why: ...
  Change: ...
  Risk: ...

## Do Not Optimize Yet

- ...

## Verification

- Commands and manual checks.
```

## Verification Commands

Run:

```bash
npm run build
npm run lint
```

For visible UI performance changes, manually test:

- Scrolling the table.
- Searching quickly.
- Sorting every numeric column.
- Switching filters.
- Opening/closing the drawer repeatedly.
- Refreshing while the table is visible.
