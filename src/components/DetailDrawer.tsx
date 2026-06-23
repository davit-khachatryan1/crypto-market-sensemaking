import { useEffect } from 'react';
import type { CoinMarketData } from '../types/coin';
import { formatPrice, formatPct, formatCompact, formatSupply } from '../utils/format';
import { useMarketStore } from '../store/marketStore';

interface StatRowProps {
  label: string;
  value: string;
  valueColor?: string;
}

function StatRow({ label, value, valueColor }: StatRowProps) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '9px 0',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <span style={{ fontFamily: 'Inter, system-ui', fontSize: '12px', color: 'var(--text-muted)' }}>
        {label}
      </span>
      <span
        style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '12.5px',
          fontVariantNumeric: 'tabular-nums',
          color: valueColor ?? 'var(--text-primary)',
        }}
      >
        {value}
      </span>
    </div>
  );
}

function pctColor(v: number | null) {
  if (v === null) return 'var(--text-muted)';
  return v >= 0 ? 'var(--up)' : 'var(--down)';
}

interface DetailDrawerProps {
  coin: CoinMarketData | null;
}

export function DetailDrawer({ coin }: DetailDrawerProps) {
  const { watchlist, toggleWatchlist, setSelectedCoinId } = useMarketStore();
  const isOpen = coin !== null;
  const isWatched = coin ? watchlist.includes(coin.id) : false;

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCoinId(null);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, setSelectedCoinId]);

  const sparkIsUp = coin ? (coin.price_change_percentage_7d_in_currency ?? 0) >= 0 : true;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={() => setSelectedCoinId(null)}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(17,21,28,0.6)',
          zIndex: 40,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 0.2s ease',
        }}
        aria-hidden
      />

      {/* Drawer panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={coin ? `${coin.name} details` : 'Coin details'}
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(380px, 100vw)',
          background: 'var(--surface)',
          borderLeft: '1px solid var(--border)',
          zIndex: 50,
          display: 'flex',
          flexDirection: 'column',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.2s ease',
          overflowY: 'auto',
        }}
      >
        {coin && (
          <>
            {/* Header */}
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                flexShrink: 0,
              }}
            >
              <img src={coin.image} alt="" width={36} height={36} style={{ borderRadius: '50%' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {coin.name}
                </div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  {coin.symbol} · #{coin.market_cap_rank}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => toggleWatchlist(coin.id)}
                  style={{
                    background: isWatched ? 'rgba(247,147,26,0.12)' : 'none',
                    border: `1px solid ${isWatched ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: '4px',
                    color: isWatched ? 'var(--accent)' : 'var(--text-muted)',
                    fontSize: '16px',
                    width: '32px',
                    height: '32px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  aria-label={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
                  aria-pressed={isWatched}
                >
                  {isWatched ? '★' : '☆'}
                </button>
                <button
                  onClick={() => setSelectedCoinId(null)}
                  style={{
                    background: 'none',
                    border: '1px solid var(--border)',
                    borderRadius: '4px',
                    color: 'var(--text-muted)',
                    fontSize: '16px',
                    width: '32px',
                    height: '32px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1,
                  }}
                  aria-label="Close detail panel"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Price */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
              <div
                style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '26px',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formatPrice(coin.current_price)}
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
                {[
                  { label: '1h', v: coin.price_change_percentage_1h_in_currency },
                  { label: '24h', v: coin.price_change_percentage_24h_in_currency },
                  { label: '7d', v: coin.price_change_percentage_7d_in_currency },
                ].map(({ label, v }) => (
                  <span key={label} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', color: pctColor(v), fontVariantNumeric: 'tabular-nums' }}>
                    {label} {formatPct(v)}
                  </span>
                ))}
              </div>
            </div>

            {/* Large sparkline */}
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border)',
                flexShrink: 0,
              }}
            >
              <div style={{ marginBottom: '6px', fontFamily: 'Space Grotesk, sans-serif', fontSize: '10px', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
                7-DAY CHART
              </div>
              <div style={{ width: '100%', overflow: 'hidden' }}>
                <svg
                  viewBox="0 0 340 100"
                  width="100%"
                  style={{ display: 'block' }}
                  aria-hidden
                >
                  <SparklineInner prices={coin.sparkline_in_7d.price} isUp={sparkIsUp} w={340} h={100} strokeW={2} />
                </svg>
              </div>
            </div>

            {/* Stats */}
            <div style={{ padding: '4px 20px 20px', flex: 1 }}>
              <StatRow label="Market Cap" value={formatCompact(coin.market_cap)} />
              <StatRow label="Volume (24h)" value={formatCompact(coin.total_volume)} />
              <StatRow label="24h High" value={formatPrice(coin.high_24h)} />
              <StatRow label="24h Low" value={formatPrice(coin.low_24h)} />
              <StatRow label="All-Time High" value={formatPrice(coin.ath)} />
              <StatRow
                label="From ATH"
                value={formatPct(coin.ath_change_percentage)}
                valueColor={pctColor(coin.ath_change_percentage)}
              />
              <StatRow label="Circulating Supply" value={formatSupply(coin.circulating_supply)} />
              <StatRow label="Total Supply" value={formatSupply(coin.total_supply)} />
            </div>
          </>
        )}
      </div>
    </>
  );
}

// Inline SVG sparkline renderer for the drawer's large chart (avoids viewBox mismatch)
function SparklineInner({
  prices,
  isUp,
  w,
  h,
  strokeW,
}: {
  prices: number[];
  isUp: boolean;
  w: number;
  h: number;
  strokeW: number;
}) {
  const PADDING = 4;
  const color = isUp ? 'var(--up)' : 'var(--down)';
  const gradId = `drawer-grad-${isUp ? 'up' : 'down'}`;

  if (prices.length < 2) return null;

  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const innerH = h - PADDING * 2;
  const innerW = w - PADDING * 2;

  const pts = prices.map((p, i) => {
    const x = PADDING + (i / (prices.length - 1)) * innerW;
    const y = PADDING + innerH - ((p - min) / range) * innerH;
    return [x, y] as [number, number];
  });

  const lineParts = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  const line = lineParts.join(' ');
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${(h - PADDING).toFixed(1)} L${pts[0][0].toFixed(1)},${(h - PADDING).toFixed(1)} Z`;

  return (
    <>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={strokeW} strokeLinejoin="round" strokeLinecap="round" />
    </>
  );
}
