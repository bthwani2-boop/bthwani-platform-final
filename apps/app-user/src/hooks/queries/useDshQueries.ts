/**
 * DSH React Query Hooks
 * Hooks للـ data fetching الخاصة بـ DSH
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys, invalidateQueries } from '../../lib/queryClient';
import { dshService } from '../../services/dsh/dshService';
import { DshOrder } from '../../types/dsh';

/**
 * جلب قائمة الطلبات
 */
export const useDshOrders = (page = 1, limit = 20) => {
  return useQuery({
    queryKey: [...queryKeys.dsh.orders(), { page, limit }],
    queryFn: () => dshService.getOrders(page, limit),
    staleTime: 1000 * 30, // 30 ثانية
  });
};

/**
 * جلب تفاصيل طلب
 */
export const useDshOrder = (orderId: string) => {
  return useQuery({
    queryKey: queryKeys.dsh.order(orderId),
    queryFn: () => dshService.getOrderDetails(orderId),
    enabled: !!orderId,
  });
};

/**
 * جلب قائمة المتاجر
 */
export const useDshStores = (filters?: { category?: string; search?: string }) => {
  return useQuery({
    queryKey: [...queryKeys.dsh.stores(), filters],
    queryFn: () => dshService.getStores(filters),
    staleTime: 1000 * 60, // دقيقة واحدة
  });
};

/**
 * جلب تفاصيل متجر
 */
export const useDshStore = (storeId: string) => {
  return useQuery({
    queryKey: queryKeys.dsh.store(storeId),
    queryFn: () => dshService.getStoreDetails(storeId),
    enabled: !!storeId,
  });
};

/**
 * جلب منتجات متجر
 */
export const useDshProducts = (storeId: string) => {
  return useQuery({
    queryKey: queryKeys.dsh.products(storeId),
    queryFn: () => dshService.getProducts(storeId),
    enabled: !!storeId,
    staleTime: 1000 * 60 * 2, // دقيقتين
  });
};

/**
 * جلب تتبع طلب
 */
export const useDshTracking = (orderId: string, enabled = true) => {
  return useQuery({
    queryKey: queryKeys.dsh.tracking(orderId),
    queryFn: () => dshService.getTracking(orderId),
    enabled: !!orderId && enabled,
    refetchInterval: 10000, // كل 10 ثواني للطلبات النشطة
  });
};

/**
 * إنشاء طلب جديد
 */
export const useCreateDshOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: Parameters<typeof dshService.createOrder>[0]) =>
      dshService.createOrder(request),
    onSuccess: () => {
      invalidateQueries.dsh.orders();
      invalidateQueries.wlt.balance();
    },
  });
};

/**
 * تحديث طلب
 */
export const useUpdateDshOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, request }: { orderId: string; request: any }) =>
      dshService.updateOrder(orderId, request),
    onSuccess: (_, { orderId }) => {
      invalidateQueries.dsh.order(orderId);
      invalidateQueries.dsh.orders();
    },
  });
};

/**
 * إلغاء طلب
 */
export const useCancelDshOrder = () => {
  return useMutation({
    mutationFn: ({ orderId, reasonId, note }: { orderId: string; reasonId: string; note?: string }) =>
      dshService.cancelOrder(orderId, reasonId, note),
    onSuccess: () => {
      invalidateQueries.dsh.orders();
    },
  });
};

/**
 * إعادة طلب
 */
export const useReorderDsh = () => {
  return useMutation({
    mutationFn: (orderId: string) => dshService.reorder(orderId),
    onSuccess: () => {
      invalidateQueries.dsh.orders();
    },
  });
};

/**
 * حساب التسعير
 */
export const useDshQuote = (params: Parameters<typeof dshService.createQuote>[0], enabled = false) => {
  return useQuery({
    queryKey: queryKeys.dsh.quote(params as Record<string, unknown>),
    queryFn: () => dshService.createQuote(params),
    enabled,
    staleTime: 1000 * 60 * 5, // 5 دقائق
  });
};

/**
 * إرسال تقييم
 */
export const useSubmitDshFeedback = () => {
  return useMutation({
    mutationFn: ({
      orderId,
      request,
    }: {
      orderId: string;
      request: { partnerRating?: number; captainRating?: number; comment?: string };
    }) => dshService.submitFeedback(orderId, request),
    onSuccess: (_, { orderId }) => {
      invalidateQueries.dsh.order(orderId);
    },
  });
};

