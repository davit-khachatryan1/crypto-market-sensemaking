# Market Review

Review the crypto market app for correctness, UI regressions, and data-flow issues.

Focus on:

- CoinGecko request behavior in `src/api/coinGecko.ts`.
- Env handling in `src/config/env.ts` and `.env.example`.
- Query states in `src/hooks/useCoinMarkets.ts`.
- Search, sort, filter, virtualization, and watchlist behavior in `src/components/MarketTable.tsx`.
- Movers strip ranking in `src/components/MoversStrip.tsx`.
- Detail drawer selection and close behavior in `src/components/DetailDrawer.tsx`.

Report findings first, ordered by severity, with exact file references. Include missing tests or manual verification gaps. Do not rewrite code unless explicitly asked.
