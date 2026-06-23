/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_COINGECKO_API_BASE_URL?: string;
  readonly VITE_COINGECKO_VS_CURRENCY?: string;
  readonly VITE_COINGECKO_ORDER?: string;
  readonly VITE_COINGECKO_PER_PAGE?: string;
  readonly VITE_COINGECKO_PAGE?: string;
  readonly VITE_COINGECKO_SPARKLINE?: string;
  readonly VITE_COINGECKO_PRICE_CHANGE_PERCENTAGE?: string;
  readonly VITE_MARKET_QUERY_STALE_TIME_MS?: string;
  readonly VITE_MARKET_QUERY_REFETCH_INTERVAL_MS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
