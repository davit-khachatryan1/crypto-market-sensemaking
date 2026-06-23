interface ErrorStateProps {
  error: Error | null;
  onRetry: () => void;
  isFetching: boolean;
}

export function ErrorState({ error, onRetry, isFetching }: ErrorStateProps) {
  const detail = error?.message ?? 'Unable to reach CoinGecko. Check your connection.';

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        padding: '2rem',
      }}
    >
      {/* Warning triangle */}
      <svg
        viewBox="0 0 24 24"
        width={32}
        height={32}
        fill="none"
        aria-hidden
      >
        <path
          d="M12 3L2 21h20L12 3z"
          stroke="var(--down)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <line x1="12" y1="10" x2="12" y2="15" stroke="var(--down)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="12" cy="18" r="0.75" fill="var(--down)" />
      </svg>

      <div style={{ textAlign: 'center', maxWidth: '340px' }}>
        <div
          style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: '16px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: '6px',
          }}
        >
          Market data unavailable
        </div>
        <div
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: '13px',
            color: 'var(--text-muted)',
            lineHeight: 1.6,
          }}
        >
          {detail}
        </div>
      </div>

      <button
        onClick={onRetry}
        disabled={isFetching}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 20px',
          background: 'none',
          border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: '4px',
          color: isFetching ? 'var(--text-muted)' : 'var(--text-primary)',
          fontFamily: 'Space Grotesk, sans-serif',
          fontSize: '13px',
          fontWeight: 500,
          letterSpacing: '0.04em',
          cursor: isFetching ? 'default' : 'pointer',
        }}
        aria-label="Retry fetching market data"
      >
        {isFetching ? (
          <>
            <svg
              viewBox="0 0 12 12"
              width={12}
              height={12}
              className="spin-icon"
              aria-hidden
            >
              <circle
                cx="6" cy="6" r="5"
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="1.5"
                strokeDasharray="20 12"
              />
            </svg>
            RETRYING…
          </>
        ) : (
          <>
            <svg viewBox="0 0 12 12" width={12} height={12} fill="none" aria-hidden>
              <path d="M2 6a4 4 0 1 1 4 4H4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <polyline points="2,4 2,6 4,6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            TRY AGAIN
          </>
        )}
      </button>
    </div>
  );
}
