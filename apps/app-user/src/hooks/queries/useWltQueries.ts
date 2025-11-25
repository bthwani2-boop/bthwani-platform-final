/**
 * WLT React Query Hooks
 * Hooks للـ data fetching الخاصة بـ WLT (المحفظة)
 */

import { useQuery, useMutation } from '@tanstack/react-query';
import { queryKeys, invalidateQueries } from '../../lib/queryClient';
import { wltService } from '../../services/wlt/wltService';

/**
 * جلب رصيد المحفظة
 */
export const useWltBalance = () => {
  return useQuery({
    queryKey: queryKeys.wlt.balance(),
    queryFn: () => wltService.getBalance(),
    staleTime: 1000 * 30, // 30 ثانية
    refetchInterval: 1000 * 60, // كل دقيقة
  });
};

/**
 * جلب الحركات المالية
 */
export const useWltTransactions = (filters?: { type?: string; startDate?: string; endDate?: string }) => {
  return useQuery({
    queryKey: queryKeys.wlt.transactions(filters),
    queryFn: () => wltService.getTransactions(filters),
    staleTime: 1000 * 30,
  });
};

/**
 * جلب تفاصيل حركة
 */
export const useWltTransaction = (transactionId: string) => {
  return useQuery({
    queryKey: queryKeys.wlt.transaction(transactionId),
    queryFn: () => wltService.getTransactionDetails(transactionId),
    enabled: !!transactionId,
  });
};

/**
 * جلب طرق الدفع
 */
export const useWltPaymentMethods = () => {
  return useQuery({
    queryKey: queryKeys.wlt.paymentMethods(),
    queryFn: () => wltService.getPaymentMethods(),
    staleTime: 1000 * 60 * 5, // 5 دقائق
  });
};

/**
 * إضافة طريقة دفع
 */
export const useAddWltPaymentMethod = () => {
  return useMutation({
    mutationFn: (data: Parameters<typeof wltService.addPaymentMethod>[0]) =>
      wltService.addPaymentMethod(data),
    onSuccess: () => {
      invalidateQueries.wlt.all();
    },
  });
};

/**
 * حذف طريقة دفع
 */
export const useRemoveWltPaymentMethod = () => {
  return useMutation({
    mutationFn: (methodId: string) => wltService.removePaymentMethod(methodId),
    onSuccess: () => {
      invalidateQueries.wlt.all();
    },
  });
};

/**
 * تعيين طريقة دفع افتراضية
 */
export const useSetDefaultWltPaymentMethod = () => {
  return useMutation({
    mutationFn: (methodId: string) => wltService.setDefaultPaymentMethod(methodId),
    onSuccess: () => {
      invalidateQueries.wlt.all();
    },
  });
};

