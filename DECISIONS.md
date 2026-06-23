# Technical Decisions

This document explains the main implementation choices in this repository and why they were made.

## Screen Structure

The app is table-first because the core task is comparison, not storytelling. A crypto reviewer needs to scan many assets across the same dimensions: rank, price, 1h %, 24h %, 7d %, market cap, volume, and recent trend. [src/components/MarketTable.tsx](/src/components/MarketTable.tsx) keeps those dimensions aligned so the eye can move vertically down one metric or horizontally across one asset.

A card grid was rejected because it would make cross-coin comparison slower. Cards would show fewer assets per viewport, repeat labels, and make numeric columns harder to align. A single dashboard with one large chart was also too narrow for the assignment: it would emphasize one selected asset while hiding the broader market movement that the user needs to sensemake.

The final structure is:

- [src/components/Header.tsx](/src/components/Header.tsx) for live/update status and manual refresh.
- A compact toolbar with [src/components/SearchBar.tsx](/src/components/SearchBar.tsx) and [src/components/SegmentControl.tsx](/src/components/SegmentControl.tsx).
- [src/components/MoversStrip.tsx](/src/components/MoversStrip.tsx) for a quick top-gainer/top-loser pulse before the table.
- [src/components/MarketTable.tsx](/src/components/MarketTable.tsx) as the primary exploration surface.
- [src/components/DetailDrawer.tsx](/src/components/DetailDrawer.tsx) for deeper inspection without navigating away from the table.

The drawer was chosen over a route change or full-page detail view because it preserves the user's scan context. Clicking a row gives more information, Escape or the close button returns to the same table position, and the table remains the main object of the interface.

## Data Fetching And State

Live data fetching is handled with TanStack Query in [src/hooks/useCoinMarkets.ts](/src/hooks/useCoinMarkets.ts). React Query was a good fit because the market list is remote server state with loading, retry, stale, cached, and refetch behavior. Rebuilding that behavior manually with `useEffect` and local state would have made the error cases more fragile, especially the distinction between first-load failure and background refetch failure.

The selected query timings are intentionally conservative:

- `staleTime: 30_000` prevents the app from treating just-fetched data as stale immediately.
- `refetchInterval: 60_000` gives the UI a live feel without hammering CoinGecko's free public API.
- `refetchOnWindowFocus: false` avoids an extra burst of requests every time the user tabs back to the page.
- Rate-limit errors are not retried because repeated requests after HTTP `429` make the rate-limit problem worse.
- Non-rate-limit errors retry up to two times to absorb transient network failures.

Client interaction state is kept in Zustand in [src/store/marketStore.ts](/src/store/marketStore.ts). Search, filter, sorting, watchlist, and selected coin are read by sibling components, so lifting all of it through React props would have made [src/App.tsx](/src/App.tsx) noisy. Zustand also lets components subscribe to specific slices, for example `useMarketStore((s) => s.search)`, which reduces unrelated re-renders.

Only the watchlist is persisted, under the localStorage key `crypto-watchlist`. Search, sort, and filter are instead synced into the URL by [src/hooks/useUrlSync.ts](/src/hooks/useUrlSync.ts), because those are useful for shareable/reloadable views. The selected drawer coin is deliberately ephemeral because preserving a drawer across reloads is less valuable and can be surprising.

## Market-Movement Visualization

Movement is shown through three complementary signals rather than one dominant chart.

First, the table exposes 1h, 24h, and 7d percentage columns. This lets a user distinguish short-lived spikes from broader weekly movement without opening anything. Second, each row includes a compact 7-day sparkline from [src/components/Sparkline.tsx](/src/components/Sparkline.tsx), using the `sparkline_in_7d.price` data returned by CoinGecko. Third, [src/components/MoversStrip.tsx](/src/components/MoversStrip.tsx) surfaces the five strongest and five weakest 24h movers so the biggest changes are visible even before sorting.

One big chart was not used because it answers a different question: "what happened to this selected asset?" The assignment is closer to "what is moving across the market?" Sparklines plus aligned percentage columns support many simultaneous comparisons, while the drawer still gives a larger 7-day chart when the user selects a specific coin.

The sparkline implementation is raw SVG instead of a charting library. The requirements are small and specific: normalize a price array, draw a line, draw a subtle area fill, and color it by direction. Keeping that in [src/components/Sparkline.tsx](/src/components/Sparkline.tsx) avoids a larger chart dependency and avoids ResizeObserver/layout complexity inside virtualized rows.

## Performance

The table uses TanStack Virtual in [src/components/MarketTable.tsx](/src/components/MarketTable.tsx). CoinGecko returns up to 250 rows in this app, and each row contains an icon, multiple formatted numeric cells, a watchlist button, and an SVG sparkline. Virtualization keeps the DOM focused on visible rows plus overscan instead of rendering every row at once.

Filtering and sorting are wrapped in `useMemo`, and search is debounced by 250ms through [src/hooks/useDebounce.ts](/src/hooks/useDebounce.ts). That keeps list derivation from running on every keystroke. Row click handlers use `useCallback`, the sort arrow is memoized, and [src/components/Sparkline.tsx](/src/components/Sparkline.tsx) is memoized so hover and store updates do not force unnecessary SVG recalculation.

The small table sparklines downsample to at most 80 points. That is enough for a visual trend at 80x32 pixels and keeps SVG path strings reasonable. The larger drawer sparkline uses the full array because only one drawer chart is visible.

Some optimizations were deliberately not added. There is no web worker for sorting/filtering because 250 rows is too small to justify worker setup and message serialization. There is no server-side pagination because the endpoint request is already fixed to one top-250 page and the assignment benefits from local sorting/filtering. There is no global normalized entity cache because the app consumes one list endpoint and does not mutate coin entities.

## Resilience

The app distinguishes between failures that block the first view and failures that happen after data is available. [src/hooks/useCoinMarkets.ts](/src/hooks/useCoinMarkets.ts) returns explicit flags for `isHardError`, `isStaleError`, and `isMockData` instead of making components infer those cases from React Query internals.

That lets the UI stay honest:

- First-load loading shows [src/components/SkeletonTable.tsx](/src/components/SkeletonTable.tsx), not a blank page.
- First-load non-429 failures show [src/components/ErrorState.tsx](/src/components/ErrorState.tsx) with a retry action.
- First-load HTTP `429` shows bundled sample data from [src/api/mockData.ts](/src/api/mockData.ts) with a visible sample-data banner in [src/components/Header.tsx](/src/components/Header.tsx).
- Background refetch failures keep the last successful live dataset visible and show [src/components/StaleBanner.tsx](/src/components/StaleBanner.tsx).

## What I Would Improve With More Time

- Add a comparison mode where the user can select two to five coins and overlay their normalized 7-day or 30-day performance on a shared axis.
- Add user-defined alert thresholds for 1h, 24h, and 7d movement, stored locally at first and later moved to a backend.
- Add more timeframes by calling historical market chart endpoints, for example 30d, 90d, and 1y views instead of relying only on the `/coins/markets` 7-day sparkline.
- Add websocket or streaming updates through a paid market-data provider so price cells can update more frequently than the current 60-second polling interval.
- Add a mobile-specific compact row/card mode so narrow screens do not rely on horizontal table scrolling.
- Add column visibility controls and saved views, especially for users who care more about liquidity, market cap, or short-term movement.
- Add API-key/proxy support so rate limits and CORS behavior can be managed outside the browser for production use.
