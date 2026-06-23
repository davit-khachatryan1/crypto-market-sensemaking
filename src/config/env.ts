const DEFAULTS = {
  coingeckoApiBaseUrl: 'https://api.coingecko.com/api/v3',
  coingeckoVsCurrency: 'usd',
  coingeckoOrder: 'market_cap_desc',
  coingeckoPerPage: 250,
  coingeckoPage: 1,
  coingeckoSparkline: true,
  coingeckoPriceChangePercentage: '1h,24h,7d',
  marketQueryStaleTimeMs: 30_000,
  marketQueryRefetchIntervalMs: 60_000,
} as const;

function envString(key: keyof ImportMetaEnv, fallback: string): string {
  const value = import.meta.env[key];
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function envNumber(key: keyof ImportMetaEnv, fallback: number): number {
  const value = import.meta.env[key];
  if (typeof value !== 'string' || !value.trim()) return fallback;

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function envBoolean(key: keyof ImportMetaEnv, fallback: boolean): boolean {
  const value = import.meta.env[key];
  if (typeof value !== 'string' || !value.trim()) return fallback;

  const normalized = value.trim().toLowerCase();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;
  return fallback;
}

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

export const env = {
  coingeckoApiBaseUrl: trimTrailingSlash(
    envString('VITE_COINGECKO_API_BASE_URL', DEFAULTS.coingeckoApiBaseUrl),
  ),
  coingeckoVsCurrency: envString(
    'VITE_COINGECKO_VS_CURRENCY',
    DEFAULTS.coingeckoVsCurrency,
  ),
  coingeckoOrder: envString('VITE_COINGECKO_ORDER', DEFAULTS.coingeckoOrder),
  coingeckoPerPage: envNumber('VITE_COINGECKO_PER_PAGE', DEFAULTS.coingeckoPerPage),
  coingeckoPage: envNumber('VITE_COINGECKO_PAGE', DEFAULTS.coingeckoPage),
  coingeckoSparkline: envBoolean(
    'VITE_COINGECKO_SPARKLINE',
    DEFAULTS.coingeckoSparkline,
  ),
  coingeckoPriceChangePercentage: envString(
    'VITE_COINGECKO_PRICE_CHANGE_PERCENTAGE',
    DEFAULTS.coingeckoPriceChangePercentage,
  ),
  marketQueryStaleTimeMs: envNumber(
    'VITE_MARKET_QUERY_STALE_TIME_MS',
    DEFAULTS.marketQueryStaleTimeMs,
  ),
  marketQueryRefetchIntervalMs: envNumber(
    'VITE_MARKET_QUERY_REFETCH_INTERVAL_MS',
    DEFAULTS.marketQueryRefetchIntervalMs,
  ),
} as const;
