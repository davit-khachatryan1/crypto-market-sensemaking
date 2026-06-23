import { useMemo, useId, memo } from 'react';

interface SparklineProps {
  prices: number[];
  isUp: boolean;
  variant?: 'sm' | 'lg';
}

const SM_W = 80;
const SM_H = 32;
const LG_W = 400;
const LG_H = 120;
const MAX_POINTS = 80;
const PADDING = 2;

function downsample(arr: number[], maxPoints: number): number[] {
  if (arr.length <= maxPoints) return arr;
  const step = arr.length / maxPoints;
  return Array.from({ length: maxPoints }, (_, i) => arr[Math.floor(i * step)]);
}

function buildPaths(
  prices: number[],
  w: number,
  h: number,
): { line: string; area: string } {
  if (prices.length < 2) return { line: '', area: '' };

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

  const lineParts = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
  const line = lineParts.join(' ');

  const area =
    `${line} L${pts[pts.length - 1][0].toFixed(2)},${(h - PADDING).toFixed(2)}` +
    ` L${pts[0][0].toFixed(2)},${(h - PADDING).toFixed(2)} Z`;

  return { line, area };
}

function SparklineInner({ prices, isUp, variant = 'sm' }: SparklineProps) {
  const uid = useId();
  const gradId = `spark-grad-${isUp ? 'up' : 'down'}-${uid}`;

  const w = variant === 'sm' ? SM_W : LG_W;
  const h = variant === 'sm' ? SM_H : LG_H;
  const strokeW = variant === 'sm' ? 1.5 : 2;

  const pts = useMemo(() => {
    if (variant === 'sm') return downsample(prices, MAX_POINTS);
    return prices;
  }, [prices, variant]);

  const { line, area } = useMemo(() => buildPaths(pts, w, h), [pts, w, h]);

  const color = isUp ? 'var(--up)' : 'var(--down)';

  if (!line) return null;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={strokeW} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// memo: prices array reference is stable between refetches; only recalculates
// when new market data arrives. Prevents 20+ SVG reconciliations on every
// row-hover or store change.
export const Sparkline = memo(SparklineInner);
