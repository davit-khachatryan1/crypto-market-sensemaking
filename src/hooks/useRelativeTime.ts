import { useState, useEffect } from 'react';

function getRelativeLabel(isoString: string | null): string {
  if (!isoString) return '';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffS = Math.floor(diffMs / 1000);
  if (diffS < 15) return 'just now';
  if (diffS < 90) return `${diffS}s ago`;
  const diffM = Math.floor(diffS / 60);
  if (diffM < 60) return `${diffM}m ago`;
  const diffH = Math.floor(diffM / 60);
  return `${diffH}h ago`;
}

export function useRelativeTime(isoString: string | null): string {
  // tick triggers re-renders every 10s so the derived label stays current
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!isoString) return;
    const id = setInterval(() => setTick((t) => t + 1), 10_000);
    return () => clearInterval(id);
  }, [isoString]);

  return getRelativeLabel(isoString);
}
