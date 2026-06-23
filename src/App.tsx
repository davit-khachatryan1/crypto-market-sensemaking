import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useCoinMarkets } from './hooks/useCoinMarkets';
import { useUrlSync } from './hooks/useUrlSync';
import { useMarketStore } from './store/marketStore';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { SegmentControl } from './components/SegmentControl';
import { MoversStrip } from './components/MoversStrip';
import { MarketTable } from './components/MarketTable';
import { DetailDrawer } from './components/DetailDrawer';
import { SkeletonTable } from './components/SkeletonTable';
import { ErrorState } from './components/ErrorState';
import { StaleBanner } from './components/StaleBanner';

const queryClient = new QueryClient();

function MarketPage() {
  useUrlSync();

  const {
    data,
    isLoading,
    isHardError,
    isStaleError,
    isMockData,
    staleLastUpdated,
    isFetching,
    refetch,
  } = useCoinMarkets();

  const selectedCoinId = useMarketStore((s) => s.selectedCoinId);

  const selectedCoin = useMemo(
    () => (selectedCoinId ? (data.find((c) => c.id === selectedCoinId) ?? null) : null),
    [data, selectedCoinId],
  );

  const lastUpdated = data.length > 0 ? data[0].last_updated : null;

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg)',
        color: 'var(--text-primary)',
        overflow: 'hidden',
      }}
    >
      {/* Header always visible — even during loading/error so user can retry */}
      <Header
        isFetching={isFetching}
        isMockData={isMockData}
        lastUpdated={lastUpdated}
        onRefresh={refetch}
      />

      {/* Loading: skeleton table (not a full-screen spinner) */}
      {isLoading && <SkeletonTable />}

      {/* Hard error: first-load network failure, no data to show */}
      {isHardError && (
        <ErrorState
          error={null}
          onRetry={refetch}
          isFetching={isFetching}
        />
      )}

      {/* Normal layout: shown for live data, stale data, and mock data */}
      {!isLoading && !isHardError && (
        <>
          {/* Toolbar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 1.5rem',
              borderBottom: '1px solid var(--border)',
              flexShrink: 0,
              flexWrap: 'wrap',
            }}
          >
            <SearchBar />
            <SegmentControl />
          </div>

          {/* Stale data banner — non-blocking, between toolbar and movers */}
          {isStaleError && (
            <StaleBanner
              lastUpdated={staleLastUpdated}
              onRetry={refetch}
              isFetching={isFetching}
            />
          )}

          <MoversStrip coins={data} />
          <MarketTable coins={data} />
          <DetailDrawer coin={selectedCoin} />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MarketPage />
    </QueryClientProvider>
  );
}
