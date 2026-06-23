interface StaleBannerProps {
  lastUpdated: string | null;
  onRetry: () => void;
  isFetching: boolean;
}

export function StaleBanner({ lastUpdated, onRetry, isFetching }: StaleBannerProps) {
  const time = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '0 1.5rem',
        height: '36px',
        flexShrink: 0,
        background: 'rgba(247,147,26,0.06)',
        borderTop: '1px solid rgba(247,147,26,0.15)',
        borderBottom: '1px solid rgba(247,147,26,0.15)',
        borderLeft: '2px solid var(--accent)',
      }}
    >
      {/* Warning icon */}
      <svg viewBox="0 0 16 16" width={14} height={14} fill="none" aria-hidden>
        <path
          d="M8 2L1 14h14L8 2z"
          stroke="var(--accent)"
          strokeWidth="1.2"
          strokeLinejoin="round"
          opacity="0.7"
        />
        <line x1="8" y1="7" x2="8" y2="10.5" stroke="var(--accent)" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
        <circle cx="8" cy="12" r="0.6" fill="var(--accent)" opacity="0.7" />
      </svg>

      <span
        style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: '12px',
          color: 'var(--text-muted)',
          flex: 1,
        }}
      >
        Live data unavailable —{' '}
        {time ? (
          <>
            showing last update from{' '}
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontVariantNumeric: 'tabular-nums',
                color: 'var(--text-primary)',
              }}
            >
              {time}
            </span>
          </>
        ) : (
          'showing cached data'
        )}
      </span>

      <button
        onClick={onRetry}
        disabled={isFetching}
        style={{
          background: 'none',
          border: '1px solid rgba(247,147,26,0.3)',
          borderRadius: '4px',
          color: isFetching ? 'var(--text-muted)' : 'var(--accent)',
          fontFamily: 'Space Grotesk, sans-serif',
          fontSize: '11px',
          fontWeight: 500,
          letterSpacing: '0.04em',
          padding: '2px 8px',
          cursor: isFetching ? 'default' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          flexShrink: 0,
        }}
        aria-label="Retry fetching live data"
      >
        {isFetching ? (
          <>
            <svg viewBox="0 0 10 10" width={10} height={10} className="spin-icon" aria-hidden>
              <circle cx="5" cy="5" r="4" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="16 8" />
            </svg>
            RETRYING
          </>
        ) : (
          'RETRY'
        )}
      </button>
    </div>
  );
}
