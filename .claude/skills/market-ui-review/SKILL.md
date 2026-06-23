# Market UI Review

Use this skill when changing market table layout, movement visualization, filters, sorting, watchlist, movers strip, or detail drawer behavior.

## Product Direction

This app should stay table-first. The primary user need is to compare many coins quickly across shared columns. Avoid replacing the table with a card grid or a single large chart unless explicitly requested.

## Key UI Files

- `src/components/MarketTable.tsx`
- `src/components/MoversStrip.tsx`
- `src/components/DetailDrawer.tsx`
- `src/components/SearchBar.tsx`
- `src/components/SegmentControl.tsx`
- `src/components/Sparkline.tsx`
- `src/store/marketStore.ts`
- `src/hooks/useUrlSync.ts`
- `src/index.css`

## Review Checklist

- Search matches coin name or symbol.
- Filters cover All, Top Gainers, Top Losers, and Watchlist.
- Sortable numeric columns still sort correctly.
- Watchlist add/remove works from table and drawer.
- URL sync still handles `q`, `sort`, `dir`, and `filter`.
- Row and movers clicks open the correct detail drawer.
- Escape, backdrop, and close button close the drawer.
- Sparklines remain compact and do not cause row height shifts.
- The table remains horizontally scrollable on narrow screens.

## Verification

Run:

```bash
npm run build
npm run lint
```

Manually test search, filtering, sorting, watchlist persistence, drawer open/close, and mobile-width horizontal scrolling.
