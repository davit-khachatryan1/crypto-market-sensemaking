import { useRef } from 'react';
import { useMarketStore } from '../store/marketStore';

export function SearchBar() {
  const search = useMarketStore((s) => s.search);
  const setSearch = useMarketStore((s) => s.setSearch);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div style={{ position: 'relative', flex: '1 1 180px', maxWidth: '320px', minWidth: 0 }}>
      <svg
        viewBox="0 0 16 16"
        width={13}
        height={13}
        style={{
          position: 'absolute',
          left: '10px',
          top: '50%',
          transform: 'translateY(-50%)',
          fill: 'none',
          stroke: 'var(--text-muted)',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
          pointerEvents: 'none',
        }}
        aria-hidden
      >
        <circle cx="6.5" cy="6.5" r="5" />
        <line x1="10.5" y1="10.5" x2="14" y2="14" />
      </svg>
      <input
        ref={inputRef}
        type="search"
        placeholder="Search name or symbol…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: '100%',
          height: '36px',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '4px',
          color: 'var(--text-primary)',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: '13px',
          paddingLeft: '30px',
          paddingRight: search ? '30px' : '10px',
          outline: 'none',
        }}
        onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
        onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
        aria-label="Search coins"
      />
      {search && (
        <button
          onClick={() => { setSearch(''); inputRef.current?.focus(); }}
          style={{
            position: 'absolute',
            right: '8px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '2px',
            lineHeight: 1,
            fontSize: '14px',
          }}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
}
