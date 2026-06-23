# Crypto Market Sensemaking

A React/Vite market browser for quickly scanning crypto price movement. The app pulls the top 250 USD markets from CoinGecko, shows compact movement signals in a table-first layout, and keeps degraded network states visible instead of silently failing.

## Run Locally

Install dependencies:

```bash
npm install
```

Create a local env file if you want to override the defaults:

```bash
cp .env.example .env
```

Start the dev server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Run lint checks:

```bash
npm run lint
```

The app is built with Vite, React 19, TypeScript, Tailwind CSS 4, TanStack Query, TanStack Table, TanStack Virtual, and Zustand. The Vite entry is [src/main.tsx](/src/main.tsx), the app shell is [src/App.tsx](/src/App.tsx), and runtime configuration is centralized in [src/config/env.ts](/src/config/env.ts).

## Environment Variables

The project runs without a `.env` file because [src/config/env.ts](/src/config/env.ts) provides defaults. To override them locally, copy [.env.example](/.env.example) to `.env`.

All variables use Vite's `VITE_` prefix, which means they are embedded into browser JavaScript. Do not put private API keys or secrets in this file.

- `VITE_COINGECKO_API_BASE_URL`: CoinGecko API base URL. Default: `https://api.coingecko.com/api/v3`.
- `VITE_COINGECKO_VS_CURRENCY`: Quote currency for `/coins/markets`. Default: `usd`.
- `VITE_COINGECKO_ORDER`: CoinGecko ordering. Default: `market_cap_desc`.
- `VITE_COINGECKO_PER_PAGE`: Number of markets requested. Default: `250`.
- `VITE_COINGECKO_PAGE`: CoinGecko page requested. Default: `1`.
- `VITE_COINGECKO_SPARKLINE`: Whether CoinGecko should include 7-day sparkline arrays. Default: `true`.
- `VITE_COINGECKO_PRICE_CHANGE_PERCENTAGE`: Comma-separated percentage windows. Default: `1h,24h,7d`.
- `VITE_MARKET_QUERY_STALE_TIME_MS`: React Query stale time. Default: `30000`.
- `VITE_MARKET_QUERY_REFETCH_INTERVAL_MS`: React Query polling interval. Default: `60000`.

## What Was Implemented

**Data source:** Live market data comes from CoinGecko in [src/api/coinGecko.ts](/src/api/coinGecko.ts). The API response is typed in [src/types/coin.ts](/src/types/coin.ts) and consumed through [src/hooks/useCoinMarkets.ts](/src/hooks/useCoinMarkets.ts).

**Movement visualization:** The main table in [src/components/MarketTable.tsx](/src/components/MarketTable.tsx) shows price, 1h %, 24h %, 7d %, market cap, 24h volume, and a 7-day sparkline per coin. The sparklines are inline SVGs from [src/components/Sparkline.tsx](/src/components/Sparkline.tsx), colored green for positive 7-day movement and red for negative movement. [src/components/MoversStrip.tsx](/src/components/MoversStrip.tsx) adds a top strip with the five largest 24h gainers and five largest 24h losers from the current dataset.

**Exploration interactions:** Users can search by name or symbol in [src/components/SearchBar.tsx](/src/components/SearchBar.tsx), filter by All / Top Gainers / Top Losers / Watchlist in [src/components/SegmentControl.tsx](/src/components/SegmentControl.tsx), sort numeric table columns, add coins to a persisted watchlist, and click a row or mover card to open [src/components/DetailDrawer.tsx](/src/components/DetailDrawer.tsx). The drawer shows price, 1h/24h/7d movement, a larger 7-day sparkline, market cap, volume, 24h high/low, ATH, ATH distance, circulating supply, and total supply. [src/hooks/useUrlSync.ts](/src/hooks/useUrlSync.ts) syncs search, sort, direction, and filter to URL parameters: `q`, `sort`, `dir`, and `filter`.

**Resilience states:** [src/components/SkeletonTable.tsx](/src/components/SkeletonTable.tsx) renders a table-shaped loading state. [src/components/ErrorState.tsx](/src/components/ErrorState.tsx) handles first-load non-429 failures with a retry button. [src/components/StaleBanner.tsx](/src/components/StaleBanner.tsx) appears when a background refetch fails after live data was already loaded, while the app continues showing the last successful data. [src/components/Header.tsx](/src/components/Header.tsx) displays live/updating status, last-updated timing, refresh control, and the sample-data warning.

## API And Fallback Behavior

The live request is:

```text
GET https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=1&sparkline=true&price_change_percentage=1h%2C24h%2C7d
```

Parameters are read from [src/config/env.ts](/src/config/env.ts) and serialized with `URLSearchParams` in [src/api/coinGecko.ts](/src/api/coinGecko.ts):

- `vs_currency=usd`
- `order=market_cap_desc`
- `per_page=250`
- `page=1`
- `sparkline=true`
- `price_change_percentage=1h,24h,7d`

The fallback is intentionally narrow. If CoinGecko returns HTTP `429` on the first load, [src/hooks/useCoinMarkets.ts](/src/hooks/useCoinMarkets.ts) returns the 25 bundled sample coins from [src/api/mockData.ts](/src/api/mockData.ts) and marks `isMockData=true`, which triggers the "SAMPLE DATA" banner in the header.

Mock data does **not** replace every failure. A first-load network error, invalid JSON parse, unexpected response shape, or non-429 HTTP error becomes a hard error state. If live data has already loaded and a later refetch fails, the app keeps showing the cached data and displays the stale-data banner instead of switching to the mock set.

React Query configuration in [src/hooks/useCoinMarkets.ts](/src/hooks/useCoinMarkets.ts), with timing values read from env:

- `staleTime: 30_000`
- `refetchInterval: 60_000`
- `refetchOnWindowFocus: false`
- no retry for rate limits
- up to two retries for non-rate-limit failures

## Known Tradeoffs And Limitations

- CoinGecko's free public API can rate-limit requests. The app handles first-load `429` with sample data, but it does not use an API key or paid/pro endpoint.
- The request is capped at CoinGecko's `per_page=250` for one page, so the table covers the top 250 markets by market cap, not the entire market.
- Sparkline history is limited to the 7-day sparkline returned by `/coins/markets`; there are no 30-day, 90-day, or intraday candlestick views.
- Data updates by polling every 60 seconds. There is no websocket stream or tick-by-tick price feed.
- Watchlist data is local to the browser via Zustand persist under `crypto-watchlist`; there is no auth, backend, sync, or multi-user support.
- Sorting and filtering happen client-side on the loaded top-250 dataset only.
- The detail drawer uses fields available in the markets endpoint. It does not fetch per-coin descriptions, links, categories, exchanges, or historical OHLC data.
- The mobile layout keeps the data table intact with horizontal scrolling instead of switching to a separate card layout.
