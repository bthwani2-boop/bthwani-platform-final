/**
 * KNZ React Query Hooks
 * Hooks للـ data fetching الخاصة بـ KNZ (السوق)
 */

import { useQuery, useMutation, useInfiniteQuery } from '@tanstack/react-query';
import { queryKeys, invalidateQueries } from '../../lib/queryClient';
import { knzService } from '../../services/knz/knzService';

interface ListingsFilters {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  city?: string;
  sortBy?: 'newest' | 'price_asc' | 'price_desc';
}

/**
 * جلب الإعلانات مع Pagination
 */
export const useKnzListings = (filters?: ListingsFilters) => {
  return useInfiniteQuery({
    queryKey: queryKeys.knz.listings(filters),
    queryFn: ({ pageParam = 1 }) => knzService.getListings({ ...filters, page: pageParam }),
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.totalPages) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60, // دقيقة واحدة
  });
};

/**
 * جلب تفاصيل إعلان
 */
export const useKnzListing = (listingId: string) => {
  return useQuery({
    queryKey: queryKeys.knz.listing(listingId),
    queryFn: () => knzService.getListingDetails(listingId),
    enabled: !!listingId,
  });
};

/**
 * جلب إعلاناتي
 */
export const useMyKnzListings = () => {
  return useQuery({
    queryKey: queryKeys.knz.myListings(),
    queryFn: () => knzService.getMyListings(),
  });
};

/**
 * جلب الفئات
 */
export const useKnzCategories = () => {
  return useQuery({
    queryKey: queryKeys.knz.categories(),
    queryFn: () => knzService.getCategories(),
    staleTime: 1000 * 60 * 60, // ساعة واحدة (الفئات لا تتغير كثيراً)
  });
};

/**
 * جلب المفضلة
 */
export const useKnzFavorites = () => {
  return useQuery({
    queryKey: queryKeys.knz.favorites(),
    queryFn: () => knzService.getFavorites(),
  });
};

/**
 * جلب الطلبات (كمشتري)
 */
export const useKnzOrders = () => {
  return useQuery({
    queryKey: queryKeys.knz.orders(),
    queryFn: () => knzService.getOrders(),
  });
};

/**
 * جلب الرسائل
 */
export const useKnzMessages = () => {
  return useQuery({
    queryKey: queryKeys.knz.messages(),
    queryFn: () => knzService.getMessages(),
    refetchInterval: 30000, // كل 30 ثانية
  });
};

/**
 * إنشاء إعلان جديد
 */
export const useCreateKnzListing = () => {
  return useMutation({
    mutationFn: (data: Parameters<typeof knzService.createListing>[0]) =>
      knzService.createListing(data),
    onSuccess: () => {
      invalidateQueries.knz.myListings();
      invalidateQueries.knz.listings();
    },
  });
};

/**
 * تحديث إعلان
 */
export const useUpdateKnzListing = () => {
  return useMutation({
    mutationFn: ({ listingId, data }: { listingId: string; data: any }) =>
      knzService.updateListing(listingId, data),
    onSuccess: (_, { listingId }) => {
      invalidateQueries.knz.myListings();
      invalidateQueries.knz.listings();
    },
  });
};

/**
 * حذف إعلان
 */
export const useDeleteKnzListing = () => {
  return useMutation({
    mutationFn: (listingId: string) => knzService.deleteListing(listingId),
    onSuccess: () => {
      invalidateQueries.knz.myListings();
      invalidateQueries.knz.listings();
    },
  });
};

/**
 * إضافة/إزالة من المفضلة
 */
export const useToggleKnzFavorite = () => {
  return useMutation({
    mutationFn: ({ listingId, isFavorite }: { listingId: string; isFavorite: boolean }) =>
      isFavorite ? knzService.removeFromFavorites(listingId) : knzService.addToFavorites(listingId),
    onSuccess: () => {
      invalidateQueries.knz.all();
    },
  });
};

/**
 * إرسال رسالة
 */
export const useSendKnzMessage = () => {
  return useMutation({
    mutationFn: ({ threadId, message }: { threadId: string; message: string }) =>
      knzService.sendMessage(threadId, message),
    onSuccess: () => {
      // Invalidate messages
    },
  });
};

/**
 * إنشاء طلب شراء
 */
export const useCreateKnzOrder = () => {
  return useMutation({
    mutationFn: (data: Parameters<typeof knzService.createOrder>[0]) =>
      knzService.createOrder(data),
    onSuccess: () => {
      invalidateQueries.knz.all();
      invalidateQueries.wlt.balance();
    },
  });
};

