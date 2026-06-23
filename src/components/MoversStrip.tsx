import { useMemo } from 'react';
import type { CoinMarketData } from '../types/coin';
import { Sparkline } from './Sparkline';
import { formatPct } from '../utils/format';
import { useMarketStore } from '../store/marketStore';

interface MoversStripProps {
  coins: CoinMarketData[];
}

interface MoverCardProps {
  coin: CoinMarketData;
  isUp: boolean;
  onClick: () => void;
}

function MoverCard({ coin, isUp, onClick }: MoverCardProps) {
  const pct = coin.price_change_percentage_24h_in_currency;
  const color = isUp ? 'var(--up)' : 'var(--down)';

  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        width: '140px',
        flexShrink: 0,
        padding: '10px 12px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderLeft: `2px solid ${color}`,
        borderRadius: 0,
        cursor: 'pointer',
        textAlign: 'left',
        outline: 'none',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderLeftColor = color)}
      onFocus={(e) => (e.currentTarget.style.outline = `2px solid var(--accent)`)}
      onBlur={(e) => (e.currentTarget.style.outline = 'none')}
      aria-label={`${coin.name} ${formatPct(pct)} in 24h`}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              letterSpacing: '0.04em',
            }}
          >
            {coin.symbol.toUpperCase()}
          </div>
          <div
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '11px',
              color,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatPct(pct)}
          </div>
        </div>
        <img
          src={coin.image}
          alt=""
          width={20}
          height={20}
          style={{ borderRadius: '50%', flexShrink: 0 }}
          loading="lazy"
        />
      </div>
      <Sparkline
        prices={coin.sparkline_in_7d.price}
        isUp={isUp}
        variant="sm"
      />
    </button>
  );
}

export function MoversStrip({ coins }: MoversStripProps) {
  const setSelectedCoinId = useMarketStore((s) => s.setSelectedCoinId);

  const { gainers, losers } = useMemo(() => {
    const valid = coins.filter((c) => c.price_change_percentage_24h_in_currency !== null);
    const sorted = [...valid].sort(
      (a, b) =>
        (b.price_change_percentage_24h_in_currency ?? 0) -
        (a.price_change_percentage_24h_in_currency ?? 0),
    );
    return {
      gainers: sorted.slice(0, 5),
      losers: sorted.slice(-5).reverse(),
    };
  }, [coins]);

  if (coins.length === 0) return null;

  return (
    <div
      style={{
        borderBottom: '1px solid var(--border)',
        padding: '12px 1.5rem',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <span
          style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: '11px',
            fontWeight: 500,
            color: 'var(--text-muted)',
            letterSpacing: '0.08em',
          }}
        >
          MOVERS (24H)
        </span>
      </div>
      <div
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {/* Divider between gainers and losers */}
        {gainers.map((coin) => (
          <MoverCard
            key={coin.id}
            coin={coin}
            isUp
            onClick={() => setSelectedCoinId(coin.id)}
          />
        ))}
        <div
          style={{
            width: '1px',
            background: 'var(--border)',
            flexShrink: 0,
            alignSelf: 'stretch',
            margin: '0 4px',
          }}
        />
        {losers.map((coin) => (
          <MoverCard
            key={coin.id}
            coin={coin}
            isUp={false}
            onClick={() => setSelectedCoinId(coin.id)}
          />
        ))}
      </div>
    </div>
  );
}
