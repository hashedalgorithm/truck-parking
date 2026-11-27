import type { ParkingRequest } from '@truck-parking/shared';
import { useCallback, useEffect, useState } from 'react';
import { listRequests } from '@/api/requests';
import type { LoadState } from '../types';

export function useRequests() {
  const [requests, setRequests] = useState<ParkingRequest[]>([]);
  const [state, setState] = useState<LoadState>('loading');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    listRequests()
      .then((result) => {
        if (!active) return;
        setRequests(result);
        setState('success');
        setRefreshFailed(false);
      })
      .catch(() => {
        if (!active) return;
        setState((current) => (current === 'success' ? current : 'error'));
        setRefreshFailed(true);
      })
      .finally(() => active && setRefreshing(false));
    return () => {
      active = false;
    };
  }, [attempt]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setRefreshFailed(false);
    setAttempt((n) => n + 1);
  }, []);

  const retry = useCallback(() => {
    setState('loading');
    setRefreshFailed(false);
    setAttempt((n) => n + 1);
  }, []);

  return { requests, state, refreshing, refreshFailed, refresh, retry };
}
