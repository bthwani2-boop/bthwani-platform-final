/**
 * useNetworkStatus Hook
 * مراقبة حالة الاتصال بالإنترنت
 */

import { useState, useEffect, useCallback } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

interface NetworkStatus {
  /** هل متصل بالإنترنت؟ */
  isConnected: boolean;
  /** هل الاتصال قوي؟ */
  isInternetReachable: boolean | null;
  /** نوع الاتصال */
  type: string;
  /** هل يتم التحميل؟ */
  isLoading: boolean;
}

/**
 * Hook لمراقبة حالة الشبكة
 */
export const useNetworkStatus = (): NetworkStatus => {
  const [status, setStatus] = useState<NetworkStatus>({
    isConnected: true,
    isInternetReachable: true,
    type: 'unknown',
    isLoading: true,
  });

  useEffect(() => {
    // جلب الحالة الأولية
    NetInfo.fetch().then((state: NetInfoState) => {
      setStatus({
        isConnected: state.isConnected ?? true,
        isInternetReachable: state.isInternetReachable,
        type: state.type,
        isLoading: false,
      });
    });

    // الاستماع للتغييرات
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setStatus({
        isConnected: state.isConnected ?? true,
        isInternetReachable: state.isInternetReachable,
        type: state.type,
        isLoading: false,
      });
    });

    return () => unsubscribe();
  }, []);

  return status;
};

/**
 * Hook للتحقق من الاتصال قبل العمليات
 */
export const useOnlineAction = () => {
  const { isConnected } = useNetworkStatus();

  const executeIfOnline = useCallback(
    async <T>(
      action: () => Promise<T>,
      offlineMessage = 'لا يوجد اتصال بالإنترنت'
    ): Promise<T | null> => {
      if (!isConnected) {
        // يمكن عرض Toast أو Alert هنا
        console.warn(offlineMessage);
        return null;
      }
      return action();
    },
    [isConnected]
  );

  return { isConnected, executeIfOnline };
};

export default useNetworkStatus;

