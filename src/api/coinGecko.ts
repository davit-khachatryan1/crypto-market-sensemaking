import type { CoinMarketData } from '../types/coin';
import { ApiError } from '../types/api';
import { env } from '../config/env';

function createMarketsParams(): URLSearchParams {
  return new URLSearchParams({
    vs_currency: env.coingeckoVsCurrency,
    order: env.coingeckoOrder,
    per_page: String(env.coingeckoPerPage),
    page: String(env.coingeckoPage),
    sparkline: String(env.coingeckoSparkline),
    price_change_percentage: env.coingeckoPriceChangePercentage,
  });
}

export async function fetchCoinMarkets(): Promise<CoinMarketData[]> {
  let response: Response;

  try {
    response = await fetch(`${env.coingeckoApiBaseUrl}/coins/markets?${createMarketsParams()}`);
  } catch (err) {
    throw new ApiError(
      `Network error: ${err instanceof Error ? err.message : 'unknown'}`,
      'network',
    );
  }

  if (response.status === 429) {
    throw new ApiError('CoinGecko rate limit exceeded (HTTP 429)', 'rate-limited', 429);
  }

  if (!response.ok) {
    throw new ApiError(
      `CoinGecko API error: HTTP ${response.status}`,
      'unknown',
      response.status,
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError('Failed to parse CoinGecko response as JSON', 'parse');
  }

  if (!Array.isArray(data)) {
    throw new ApiError('Unexpected CoinGecko response shape (not an array)', 'parse');
  }

  return data as CoinMarketData[];
}
