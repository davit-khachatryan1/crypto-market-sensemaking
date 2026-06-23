# Resilience State Testing

Use this skill when changing loading, error, mock fallback, stale-data, retry, or refresh behavior.

## Intended States

- `isLoading`: first request in progress, renders `SkeletonTable`.
- `isMockData`: first-load HTTP 429, renders `MOCK_COINS` and the header sample-data banner.
- `isHardError`: first-load non-429/network/parse failure, renders `ErrorState`.
- `isStaleError`: background refetch failed after live data exists, keeps cached data and renders `StaleBanner`.

## Relevant Files

- `src/hooks/useCoinMarkets.ts`
- `src/api/coinGecko.ts`
- `src/types/api.ts`
- `src/api/mockData.ts`
- `src/components/Header.tsx`
- `src/components/SkeletonTable.tsx`
- `src/components/ErrorState.tsx`
- `src/components/StaleBanner.tsx`

## Manual Test Ideas

- Use Chrome DevTools Network Offline before the first load to test hard error.
- Load live data, switch Network Offline, then click Refresh to test stale data.
- Temporarily simulate an HTTP 429 in `fetchCoinMarkets` to test mock data and the sample-data banner.
- Restore all temporary test edits before finishing.

## Verification

Run:

```bash
npm run build
npm run lint
```
