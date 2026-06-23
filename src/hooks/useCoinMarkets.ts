import { useQuery } from '@tanstack/react-query';
import { fetchCoinMarkets } from '../api/coinGecko';
import { MOCK_COINS } from '../api/mockData';
import { env } from '../config/env';
import { isRateLimited } from '../types/api';
import type { CoinMarketData } from '../types/coin';

export const COIN_MARKETS_QUERY_KEY = ['coinMarkets'] as const;

export interface UseCoinMarketsResult {
  data: CoinMarketData[];
  isLoading: boolean;
  /** First-load network/parse failure — no data to show, user should retry */
  isHardError: boolean;
  /** Background refetch failed but we still have the last successful data */
  isStaleError: boolean;
  /** CoinGecko rate-limited on first load — showing bundled sample data */
  isMockData: boolean;
  /** ISO timestamp of last successful live data, only set when isStaleError */
  staleLastUpdated: string | null;
  isFetching: boolean;
  refetch: () => void;
}

export function useCoinMarkets(): UseCoinMarketsResult {
  const query = useQuery({
    queryKey: COIN_MARKETS_QUERY_KEY,
    queryFn: fetchCoinMarkets,
    staleTime: env.marketQueryStaleTimeMs,
    refetchInterval: env.marketQueryRefetchIntervalMs,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      if (isRateLimited(error)) return false;
      return failureCount < 2;
    },
  });

  // Priority order: stale > mock > hard error
  // Stale: we have previous live data but the latest refetch failed
  const isStaleError = query.isError && query.data !== undefined;
  // Mock: first load, rate-limited — show bundled sample
  const isMockData = query.isError && !query.data && isRateLimited(query.error);
  // Hard error: first load, non-429 failure (network down, parse failure)
  const isHardError = query.isError && !query.data && !isRateLimited(query.error);

  let data: CoinMarketData[];
  if (isStaleError) {
    data = query.data ?? [];
  } else if (isMockData) {
    data = MOCK_COINS;
  } else {
    data = query.data ?? [];
  }

  const staleLastUpdated =
    isStaleError && data.length > 0 ? data[0].last_updated : null;

  return {
    data,
    isLoading: query.isLoading,
    isHardError,
    isStaleError,
    isMockData,
    staleLastUpdated,
    isFetching: query.isFetching,
    refetch: () => void query.refetch(),
  };
}
