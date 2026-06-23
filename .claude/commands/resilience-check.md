# Resilience Check

Audit the app's loading, failure, mock-data, and stale-data behavior.

Verify the intended policy:

- Loading: first request in progress shows `SkeletonTable`.
- Mock fallback: only first-load HTTP 429 uses `MOCK_COINS` and shows the header sample-data banner.
- Hard error: first-load network, parse, unexpected shape, or non-429 HTTP failures show `ErrorState`.
- Stale state: after live data exists, a failed refetch keeps prior data and shows `StaleBanner`.

Check these files:

- `src/api/coinGecko.ts`
- `src/hooks/useCoinMarkets.ts`
- `src/components/Header.tsx`
- `src/components/ErrorState.tsx`
- `src/components/StaleBanner.tsx`
- `src/api/mockData.ts`

End with concrete manual test steps for Chrome DevTools or temporary local mocks.
