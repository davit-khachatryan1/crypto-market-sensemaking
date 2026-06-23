import { useMemo, useRef, useCallback, memo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { CoinMarketData } from '../types/coin';
import { Sparkline } from './Sparkline';
import { formatPrice, formatPct, formatCompact } from '../utils/format';
import { useMarketStore } from '../store/marketStore';
import type { SortKey } from '../store/marketStore';
import { useDebounce } from '../hooks/useDebounce';

const ROW_HEIGHT = 48;
const col = createColumnHelper<CoinMarketData>();

// Sum of all column sizes + 2×24px horizontal padding = table minimum width on mobile
const COL_SIZES = [52, 220, 120, 90, 90, 90, 130, 130, 96, 44];
const TABLE_MIN_WIDTH = COL_SIZES.reduce((s, w) => s + w, 0) + 48; // 1062 + 48 = 1110

function PctCell({ value }: { value: number | null }) {
  if (value === null) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
  const isUp = value >= 0;
  return (
    <span
      style={{
        color: isUp ? 'var(--up)' : 'var(--down)',
        fontFamily: 'JetBrains Mono, monospace',
        fontVariantNumeric: 'tabular-nums',
        fontSize: '12.5px',
      }}
    >
      {formatPct(value)}
    </span>
  );
}

// Stable selector: only re-renders when THIS coin's watchlist status changes
function StarButton({ coinId }: { coinId: string }) {
  const isWatched = useMarketStore((s) => s.watchlist.includes(coinId));
  const toggleWatchlist = useMarketStore((s) => s.toggleWatchlist);

  return (
    <button
      onClick={(e) => { e.stopPropagation(); toggleWatchlist(coinId); }}
      style={{
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontSize: '14px',
        color: isWatched ? 'var(--accent-gold, #FFD600)' : 'var(--text-muted)',
        padding: '4px',
        lineHeight: 1,
        transition: 'color 0.1s',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '28px',
        height: '28px',
        borderRadius: '4px',
      }}
      aria-label={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
      aria-pressed={isWatched}
      title={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
    >
      {isWatched ? '★' : '☆'}
    </button>
  );
}

const COLUMNS = [
  col.accessor('market_cap_rank', {
    id: 'market_cap_rank',
    header: '#',
    size: 52,
    enableSorting: true,
    cell: (info) => (
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
        {info.getValue()}
      </span>
    ),
  }),
  col.display({
    id: 'name',
    header: 'Name',
    size: 220,
    enableSorting: false,
    cell: ({ row }) => {
      const coin = row.original;
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img src={coin.image} alt="" width={20} height={20} style={{ borderRadius: '50%', flexShrink: 0 }} loading="lazy" />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {coin.name}
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              {coin.symbol}
            </div>
          </div>
        </div>
      );
    },
  }),
  col.accessor('current_price', {
    id: 'current_price',
    header: 'Price',
    size: 120,
    enableSorting: true,
    cell: (info) => (
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12.5px', color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
        {formatPrice(info.getValue())}
      </span>
    ),
  }),
  col.accessor('price_change_percentage_1h_in_currency', {
    id: 'price_change_percentage_1h_in_currency',
    header: '1h %',
    size: 90,
    enableSorting: true,
    cell: (info) => <PctCell value={info.getValue()} />,
  }),
  col.accessor('price_change_percentage_24h_in_currency', {
    id: 'price_change_percentage_24h_in_currency',
    header: '24h %',
    size: 90,
    enableSorting: true,
    cell: (info) => <PctCell value={info.getValue()} />,
  }),
  col.accessor('price_change_percentage_7d_in_currency', {
    id: 'price_change_percentage_7d_in_currency',
    header: '7d %',
    size: 90,
    enableSorting: true,
    cell: (info) => <PctCell value={info.getValue()} />,
  }),
  col.accessor('market_cap', {
    id: 'market_cap',
    header: 'Market Cap',
    size: 130,
    enableSorting: true,
    cell: (info) => (
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12.5px', color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
        {formatCompact(info.getValue())}
      </span>
    ),
  }),
  col.accessor('total_volume', {
    id: 'total_volume',
    header: 'Volume (24h)',
    size: 130,
    enableSorting: true,
    cell: (info) => (
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12.5px', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
        {formatCompact(info.getValue())}
      </span>
    ),
  }),
  col.display({
    id: 'sparkline',
    header: '7d Chart',
    size: 96,
    enableSorting: false,
    cell: ({ row }) => {
      const coin = row.original;
      const isUp = (coin.price_change_percentage_7d_in_currency ?? 0) >= 0;
      return <Sparkline prices={coin.sparkline_in_7d.price} isUp={isUp} variant="sm" />;
    },
  }),
  col.display({
    id: 'watchlist',
    header: '',
    size: 44,
    enableSorting: false,
    cell: ({ row }) => <StarButton coinId={row.original.id} />,
  }),
];

const SORT_KEY_MAP: Partial<Record<string, SortKey>> = {
  market_cap_rank: 'market_cap_rank',
  current_price: 'current_price',
  price_change_percentage_1h_in_currency: 'price_change_percentage_1h_in_currency',
  price_change_percentage_24h_in_currency: 'price_change_percentage_24h_in_currency',
  price_change_percentage_7d_in_currency: 'price_change_percentage_7d_in_currency',
  market_cap: 'market_cap',
  total_volume: 'total_volume',
};

interface MarketTableProps {
  coins: CoinMarketData[];
}

const SortArrow = memo(function SortArrow({ dir }: { dir: 'asc' | 'desc' | false }) {
  if (!dir) return null;
  return (
    <span style={{ marginLeft: '4px', color: 'var(--accent)', fontSize: '10px' }}>
      {dir === 'asc' ? '▲' : '▼'}
    </span>
  );
});

export function MarketTable({ coins }: MarketTableProps) {
  // Sliced selectors — each re-renders only when its own slice changes
  const search = useMarketStore((s) => s.search);
  const sortKey = useMarketStore((s) => s.sortKey);
  const sortDir = useMarketStore((s) => s.sortDir);
  const filter = useMarketStore((s) => s.filter);
  const watchlist = useMarketStore((s) => s.watchlist);
  const setSort = useMarketStore((s) => s.setSort);
  const selectedCoinId = useMarketStore((s) => s.selectedCoinId);
  const setSelectedCoinId = useMarketStore((s) => s.setSelectedCoinId);

  // Debounce search so displayCoins only re-derives 250ms after last keystroke
  const debouncedSearch = useDebounce(search, 250);

  const displayCoins = useMemo(() => {
    let list = coins;

    if (filter === 'gainers') {
      list = list.filter((c) => (c.price_change_percentage_24h_in_currency ?? 0) > 0);
    } else if (filter === 'losers') {
      list = list.filter((c) => (c.price_change_percentage_24h_in_currency ?? 0) < 0);
    } else if (filter === 'watchlist') {
      list = list.filter((c) => watchlist.includes(c.id));
    }

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      list = list.filter(
        (c) => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q),
      );
    }

    list = [...list].sort((a, b) => {
      const aVal = a[sortKey] ?? (sortDir === 'asc' ? Infinity : -Infinity);
      const bVal = b[sortKey] ?? (sortDir === 'asc' ? Infinity : -Infinity);
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [coins, filter, watchlist, debouncedSearch, sortKey, sortDir]);

  const sorting: SortingState = [{ id: sortKey, desc: sortDir === 'desc' }];

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table v8 returns non-memoizable functions; component is correct
  const table = useReactTable({
    data: displayCoins,
    columns: COLUMNS,
    state: { sorting },
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      if (next.length > 0) {
        const mapped = SORT_KEY_MAP[next[0].id];
        if (mapped) setSort(mapped);
      }
    },
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
  });

  const { rows } = table.getRowModel();

  const parentRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const totalHeight = virtualizer.getTotalSize();

  const handleRowClick = useCallback(
    (id: string) => {
      setSelectedCoinId(id === selectedCoinId ? null : id);
    },
    [setSelectedCoinId, selectedCoinId],
  );

  if (displayCoins.length === 0) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px' }}>
        No coins match your filter.
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/*
        Shared horizontal scroll container wraps both header and virtual rows so they
        scroll together. The minWidth div ensures the table never compresses below its
        natural column width on mobile — the outer container scrolls to reveal it.
      */}
      <div
        className="scrollbar-none"
        style={{
          flex: 1,
          minHeight: 0,
          overflowX: 'auto',
          overflowY: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        <div
          style={{
            minWidth: TABLE_MIN_WIDTH,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          {/* Column header — stays pinned at top while rows scroll vertically */}
          <div
            style={{
              borderBottom: '1px solid var(--border)',
              background: 'var(--surface)',
              flexShrink: 0,
            }}
          >
            {table.getHeaderGroups().map((hg) => (
              <div
                key={hg.id}
                role="row"
                style={{ display: 'flex', alignItems: 'center', height: '36px', padding: '0 1.5rem', gap: 0 }}
              >
                {hg.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const isSorted = header.column.getIsSorted();
                  return (
                    <div
                      key={header.id}
                      role="columnheader"
                      aria-sort={
                        isSorted === 'asc'
                          ? 'ascending'
                          : isSorted === 'desc'
                          ? 'descending'
                          : canSort
                          ? 'none'
                          : undefined
                      }
                      style={{
                        width: header.getSize(),
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        fontFamily: 'Space Grotesk, sans-serif',
                        fontSize: '11px',
                        fontWeight: 500,
                        letterSpacing: '0.06em',
                        color: isSorted ? 'var(--text-primary)' : 'var(--text-muted)',
                        cursor: canSort ? 'pointer' : 'default',
                        userSelect: 'none',
                        paddingRight: '8px',
                        borderRadius: canSort ? '2px' : undefined,
                      }}
                      tabIndex={canSort ? 0 : undefined}
                      onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                      onKeyDown={
                        canSort
                          ? (e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                header.column.getToggleSortingHandler()?.(e);
                              }
                            }
                          : undefined
                      }
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      <SortArrow dir={isSorted as 'asc' | 'desc' | false} />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Virtualized rows — vertical scroll only; horizontal handled by outer container */}
          <div
            ref={parentRef}
            style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}
            role="rowgroup"
          >
            <div style={{ height: totalHeight, position: 'relative' }}>
              {virtualItems.map((vItem) => {
                const row = rows[vItem.index];
                const coin = row.original;
                const isSelected = selectedCoinId === coin.id;

                return (
                  <div
                    key={row.id}
                    role="row"
                    aria-selected={isSelected}
                    tabIndex={0}
                    style={{
                      position: 'absolute',
                      top: vItem.start,
                      left: 0,
                      right: 0,
                      height: ROW_HEIGHT,
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0 1.5rem',
                      borderBottom: '1px solid var(--border)',
                      cursor: 'pointer',
                      borderLeft: isSelected ? '2px solid var(--accent)' : '2px solid transparent',
                      background: isSelected ? 'rgba(247,147,26,0.05)' : 'transparent',
                      outline: 'none',
                    }}
                    onClick={() => handleRowClick(coin.id)}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.borderLeftColor = 'rgba(247,147,26,0.4)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.borderLeftColor = 'transparent';
                    }}
                    onFocus={(e) => {
                      if (!isSelected) e.currentTarget.style.borderLeftColor = 'var(--accent)';
                      e.currentTarget.style.boxShadow = 'inset 0 0 0 1px rgba(247,147,26,0.2)';
                    }}
                    onBlur={(e) => {
                      if (!isSelected) e.currentTarget.style.borderLeftColor = 'transparent';
                      e.currentTarget.style.boxShadow = '';
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleRowClick(coin.id);
                      }
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <div
                        key={cell.id}
                        role="cell"
                        style={{ width: cell.column.getSize(), flexShrink: 0, paddingRight: '8px' }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Footer — outside scroll container so it stays anchored */}
      <div
        style={{
          borderTop: '1px solid var(--border)',
          padding: '6px 1.5rem',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: 'var(--text-muted)' }}>
          {displayCoins.length} coins
          {debouncedSearch && ` matching "${debouncedSearch}"`}
        </span>
      </div>
    </div>
  );
}
