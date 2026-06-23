import { useRelativeTime } from '../hooks/useRelativeTime';

interface HeaderProps {
  isFetching: boolean;
  isMockData: boolean;
  lastUpdated: string | null;
  onRefresh: () => void;
}

export function Header({ isFetching, isMockData, lastUpdated, onRefresh }: HeaderProps) {
  const relativeTime = useRelativeTime(lastUpdated);

  return (
    <header
      style={{
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface)',
        flexShrink: 0,
      }}
    >
      {/* Main header row */}
      <div
        style={{
          padding: '0 1rem',
          height: '48px',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
        }}
      >
        <h1
          style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: 'clamp(13px, 3.5vw, 15px)',
            fontWeight: 700,
            letterSpacing: '0.02em',
            margin: 0,
            userSelect: 'none',
            background: 'linear-gradient(to right, #F7931A, #FFD600)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            flexShrink: 0,
          }}
        >
          CRYPTO MARKET
        </h1>

        {/* Live status dot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
          <span
            className={isFetching ? 'live-dot' : undefined}
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: isFetching ? 'var(--accent)' : 'rgba(34,197,94,0.8)',
              display: 'inline-block',
              flexShrink: 0,
            }}
            aria-hidden
          />
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.04em',
            }}
          >
            {isFetching ? 'UPDATING…' : 'LIVE'}
          </span>
        </div>

        {/* Relative timestamp — hidden on very narrow screens */}
        {!isFetching && relativeTime && (
          <span
            className="hide-below-480"
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '11px',
              color: 'var(--text-muted)',
              flexShrink: 0,
            }}
          >
            Updated {relativeTime}
          </span>
        )}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Refresh button — fixed minWidth prevents layout shift on REFRESH→REFRESHING */}
        <button
          onClick={onRefresh}
          disabled={isFetching}
          className="btn-orange-glow"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            color: '#ffffff',
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: '11px',
            fontWeight: 600,
            padding: '5px 10px',
            borderRadius: '4px',
            cursor: isFetching ? 'default' : 'pointer',
            letterSpacing: '0.04em',
            minWidth: '110px',
            border: 'none',
            flexShrink: 0,
            opacity: isFetching ? 0.75 : 1,
          }}
          aria-label={isFetching ? 'Refreshing market data' : 'Refresh market data'}
        >
          {isFetching ? (
            <>
              <svg
                viewBox="0 0 12 12"
                width={11}
                height={11}
                className="spin-icon"
                aria-hidden
              >
                <circle
                  cx="6" cy="6" r="5"
                  fill="none"
                  stroke="rgba(255,255,255,0.8)"
                  strokeWidth="1.5"
                  strokeDasharray="20 10"
                />
              </svg>
              REFRESHING
            </>
          ) : (
            <>
              <svg viewBox="0 0 12 12" width={11} height={11} fill="none" aria-hidden>
                <path
                  d="M10 6A4 4 0 1 1 8 2.27"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <polyline points="8,1 8,3.5 10.5,3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              REFRESH
            </>
          )}
        </button>
      </div>

      {/* Mock data warning — full-width stripe */}
      {isMockData && (
        <div
          role="status"
          aria-live="polite"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '7px 1rem',
            background: 'rgba(247,147,26,0.12)',
            borderTop: '1px solid rgba(247,147,26,0.3)',
          }}
        >
          <svg viewBox="0 0 16 16" width={14} height={14} fill="none" aria-hidden style={{ flexShrink: 0 }}>
            <circle cx="8" cy="8" r="6.5" stroke="var(--accent)" strokeWidth="1.2" />
            <line x1="8" y1="5" x2="8" y2="9" stroke="var(--accent)" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="8" cy="11" r="0.7" fill="var(--accent)" />
          </svg>
          <span
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontSize: '12px',
              color: 'var(--accent)',
              letterSpacing: '0.02em',
            }}
          >
            <strong>SAMPLE DATA</strong> — CoinGecko rate-limited · showing 25 bundled coins, not live market data
          </span>
        </div>
      )}
    </header>
  );
}
