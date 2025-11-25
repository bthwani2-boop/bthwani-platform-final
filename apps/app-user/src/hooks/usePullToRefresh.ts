/**
 * usePullToRefresh Hook
 * Hook لإدارة Pull to Refresh
 */

import { useState, useCallback } from 'react';

interface UsePullToRefreshOptions {
  /** الوظيفة التي يتم تنفيذها عند السحب */
  onRefresh: () => Promise<void>;
  /** الحد الأدنى لمدة التحديث (مللي ثانية) */
  minDuration?: number;
}

interface UsePullToRefreshReturn {
  /** هل يتم التحديث؟ */
  refreshing: boolean;
  /** وظيفة التحديث */
  handleRefresh: () => Promise<void>;
}

/**
 * Hook لإدارة Pull to Refresh
 * يضمن حد أدنى لمدة التحديث لتجربة مستخدم أفضل
 */
export const usePullToRefresh = ({
  onRefresh,
  minDuration = 500,
}: UsePullToRefreshOptions): UsePullToRefreshReturn => {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    const startTime = Date.now();

    try {
      await onRefresh();
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      // ضمان الحد الأدنى لمدة التحديث
      const elapsed = Date.now() - startTime;
      const remainingTime = Math.max(0, minDuration - elapsed);

      setTimeout(() => {
        setRefreshing(false);
      }, remainingTime);
    }
  }, [onRefresh, minDuration]);

  return {
    refreshing,
    handleRefresh,
  };
};

/**
 * usePullToRefreshWithQueries
 * Hook متخصص للاستخدام مع React Query
 */
export const usePullToRefreshWithQueries = (
  refetchFunctions: Array<() => Promise<unknown>>
): UsePullToRefreshReturn => {
  const onRefresh = useCallback(async () => {
    await Promise.all(refetchFunctions.map((fn) => fn()));
  }, [refetchFunctions]);

  return usePullToRefresh({ onRefresh });
};

export default usePullToRefresh;

