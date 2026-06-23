import { useMarketStore } from '../store/marketStore';
import type { FilterSegment } from '../store/marketStore';

const SEGMENTS: { key: FilterSegment; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'gainers', label: 'Top Gainers' },
  { key: 'losers', label: 'Top Losers' },
  { key: 'watchlist', label: 'Watchlist' },
];

export function SegmentControl() {
  const filter = useMarketStore((s) => s.filter);
  const setFilter = useMarketStore((s) => s.setFilter);

  return (
    <div
      role="group"
      aria-label="Market filter"
      className="scrollbar-none"
      style={{
        display: 'flex',
        gap: '4px',
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
        flexShrink: 0,
        paddingBottom: '1px', // prevent bottom clip on some browsers
      }}
    >
      {SEGMENTS.map(({ key, label }) => {
        const active = filter === key;
        const isWatchlist = key === 'watchlist';
        return (
          <button
            key={key}
            onClick={() => setFilter(key)}
            style={{
              height: '36px',
              padding: '0 12px',
              background: active
                ? isWatchlist
                  ? 'rgba(247,147,26,0.15)'
                  : 'linear-gradient(to right, #EA580C, #F7931A)'
                : 'none',
              border: active
                ? isWatchlist
                  ? '1px solid var(--accent)'
                  : 'none'
                : '1px solid var(--border)',
              borderRadius: '4px',
              color: active ? '#ffffff' : 'var(--text-muted)',
              fontFamily: 'Space Grotesk, sans-serif',
              fontSize: '12px',
              fontWeight: active ? 600 : 400,
              letterSpacing: '0.03em',
              cursor: 'pointer',
              transition: 'all 0.1s',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              boxShadow: active && !isWatchlist
                ? '0 0 12px -3px rgba(247,147,26,0.5)'
                : 'none',
            }}
            aria-pressed={active}
          >
            {isWatchlist && (
              <span style={{ color: active ? '#FFD600' : 'var(--accent)', marginRight: '4px' }}>★</span>
            )}
            {label}
          </button>
        );
      })}
    </div>
  );
}
