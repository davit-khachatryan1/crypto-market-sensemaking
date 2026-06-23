// Column widths must stay in sync with COL_SIZES in MarketTable.tsx
const COL_WIDTHS = [52, 220, 120, 90, 90, 90, 130, 130, 96, 44] as const;
const COL_HEADERS = ['#', 'Name', 'Price', '1h %', '24h %', '7d %', 'Market Cap', 'Volume (24h)', '7d Chart', ''] as const;
const ROW_HEIGHT = 48;
const SKELETON_ROWS = 14;
const TABLE_MIN_WIDTH = COL_WIDTHS.reduce((s, w) => s + w, 0) + 48; // 1062 + 48

function ShimmerCell({ width, isFirst }: { width: number; isFirst?: boolean }) {
  const barWidth = isFirst ? 20 : Math.min(width - 16, width * 0.7);
  const barHeight = isFirst ? 12 : 10;
  return (
    <div
      style={{
        width,
        flexShrink: 0,
        paddingRight: '8px',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div
        className="skeleton-shimmer"
        style={{ width: barWidth, height: barHeight }}
      />
    </div>
  );
}

export function SkeletonTable() {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Horizontal scroll wrapper — mirrors MarketTable's structure */}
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
        <div style={{ minWidth: TABLE_MIN_WIDTH, flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <div
            style={{
              borderBottom: '1px solid var(--border)',
              background: 'var(--surface)',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '36px',
                padding: '0 1.5rem',
              }}
            >
              {COL_HEADERS.map((label, i) => (
                <div
                  key={i}
                  style={{
                    width: COL_WIDTHS[i],
                    flexShrink: 0,
                    fontFamily: 'Space Grotesk, sans-serif',
                    fontSize: '11px',
                    fontWeight: 500,
                    letterSpacing: '0.06em',
                    color: 'var(--text-muted)',
                    paddingRight: '8px',
                  }}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Skeleton rows */}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            {Array.from({ length: SKELETON_ROWS }, (_, rowIdx) => (
              <div
                key={rowIdx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  height: ROW_HEIGHT,
                  padding: '0 1.5rem',
                  borderBottom: '1px solid var(--border)',
                  borderLeft: '2px solid transparent',
                }}
              >
                {COL_WIDTHS.map((w, i) => (
                  <ShimmerCell
                    key={i}
                    width={w}
                    isFirst={i === 0}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
