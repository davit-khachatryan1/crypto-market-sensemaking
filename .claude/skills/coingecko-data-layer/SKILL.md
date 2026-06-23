# CoinGecko Data Layer

Use this skill when changing the CoinGecko request, env configuration, query timing, or fallback behavior.

## Current Contract

The app requests:

```text
GET /coins/markets
```

with these defaults from `src/config/env.ts` and `.env.example`:

- `vs_currency=usd`
- `order=market_cap_desc`
- `per_page=250`
- `page=1`
- `sparkline=true`
- `price_change_percentage=1h,24h,7d`

The full default base URL is:

```text
https://api.coingecko.com/api/v3
```

## Files To Update Together

- `src/config/env.ts`
- `src/vite-env.d.ts`
- `.env.example`
- `src/api/coinGecko.ts`
- `src/hooks/useCoinMarkets.ts`
- `README.md`

## Rules

- Keep all configurable request values in `src/config/env.ts`.
- Keep `.env.example` complete and safe to commit.
- Do not put private API keys in `VITE_` variables. They are public in browser bundles.
- Use `URLSearchParams` for request query construction.
- Preserve typed errors through `ApiError` in `src/types/api.ts`.

## Verification

Run:

```bash
npm run build
npm run lint
```

If behavior changes, manually verify live load, rate-limit fallback, hard error, and stale-data states.
