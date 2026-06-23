import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type SortKey =
  | 'market_cap_rank'
  | 'current_price'
  | 'price_change_percentage_1h_in_currency'
  | 'price_change_percentage_24h_in_currency'
  | 'price_change_percentage_7d_in_currency'
  | 'market_cap'
  | 'total_volume';

export type FilterSegment = 'all' | 'gainers' | 'losers' | 'watchlist';

interface MarketState {
  search: string;
  sortKey: SortKey;
  sortDir: 'asc' | 'desc';
  filter: FilterSegment;
  watchlist: string[];
  selectedCoinId: string | null;
}

interface MarketActions {
  setSearch: (q: string) => void;
  setSort: (key: SortKey) => void;
  toggleSortDir: () => void;
  setSortKeyAndDir: (key: SortKey, dir: 'asc' | 'desc') => void;
  setFilter: (f: FilterSegment) => void;
  toggleWatchlist: (id: string) => void;
  setSelectedCoinId: (id: string | null) => void;
}

type MarketStore = MarketState & MarketActions;

// Watchlist is persisted; the rest is ephemeral (URL handles it)
const DEFAULT_STATE: MarketState = {
  search: '',
  sortKey: 'market_cap_rank',
  sortDir: 'asc',
  filter: 'all',
  watchlist: [],
  selectedCoinId: null,
};

export const useMarketStore = create<MarketStore>()(
  persist(
    (set) => ({
      ...DEFAULT_STATE,

      setSearch: (q) => set({ search: q }),

      setSort: (key) =>
        set((s) => ({
          sortKey: key,
          // same column → flip direction; new column → default asc (except rank stays asc)
          sortDir: s.sortKey === key ? (s.sortDir === 'asc' ? 'desc' : 'asc') : 'asc',
        })),

      toggleSortDir: () =>
        set((s) => ({ sortDir: s.sortDir === 'asc' ? 'desc' : 'asc' })),

      setSortKeyAndDir: (key, dir) => set({ sortKey: key, sortDir: dir }),

      setFilter: (f) => set({ filter: f }),

      toggleWatchlist: (id) =>
        set((s) => ({
          watchlist: s.watchlist.includes(id)
            ? s.watchlist.filter((x) => x !== id)
            : [...s.watchlist, id],
        })),

      setSelectedCoinId: (id) => set({ selectedCoinId: id }),
    }),
    {
      name: 'crypto-watchlist',
      partialize: (s) => ({ watchlist: s.watchlist }),
    },
  ),
);
