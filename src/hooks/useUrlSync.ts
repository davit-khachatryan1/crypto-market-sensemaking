import { useEffect, useRef } from 'react';
import { useMarketStore } from '../store/marketStore';
import type { FilterSegment, SortKey } from '../store/marketStore';

const VALID_SORT_KEYS = new Set<string>([
  'market_cap_rank', 'current_price',
  'price_change_percentage_1h_in_currency',
  'price_change_percentage_24h_in_currency',
  'price_change_percentage_7d_in_currency',
  'market_cap', 'total_volume',
]);

const VALID_FILTERS = new Set<string>(['all', 'gainers', 'losers', 'watchlist']);

export function useUrlSync() {
  const { search, sortKey, sortDir, filter, setSortKeyAndDir, setSearch, setFilter } =
    useMarketStore();
  const hydrated = useRef(false);

  // Hydrate store from URL once on mount
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') ?? '';
    const sort = params.get('sort') ?? '';
    const dir = params.get('dir') ?? '';
    const f = params.get('filter') ?? '';

    if (q) setSearch(q);
    if (VALID_SORT_KEYS.has(sort) && (dir === 'asc' || dir === 'desc')) {
      setSortKeyAndDir(sort as SortKey, dir);
    }
    if (VALID_FILTERS.has(f)) setFilter(f as FilterSegment);
  }, [setSearch, setSortKeyAndDir, setFilter]);

  // Write URL on state changes (after initial hydration)
  useEffect(() => {
    if (!hydrated.current) return;
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    if (sortKey !== 'market_cap_rank') params.set('sort', sortKey);
    if (sortDir !== 'asc') params.set('dir', sortDir);
    if (filter !== 'all') params.set('filter', filter);

    const qs = params.toString();
    const url = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    history.replaceState(null, '', url);
  }, [search, sortKey, sortDir, filter]);
}
