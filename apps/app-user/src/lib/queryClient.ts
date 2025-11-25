/**
 * React Query Client Configuration
 * إعداد TanStack Query للـ data fetching والـ caching
 */

import { QueryClient } from '@tanstack/react-query';

/**
 * Query Client مع إعدادات مُحسّنة للموبايل
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache time: 5 دقائق
      gcTime: 1000 * 60 * 5,
      // Stale time: 30 ثانية (البيانات تعتبر قديمة بعد 30 ثانية)
      staleTime: 1000 * 30,
      // إعادة المحاولة مرة واحدة فقط
      retry: 1,
      // لا نعيد الـ fetch عند focus للموبايل
      refetchOnWindowFocus: false,
      // لا نعيد الـ fetch عند إعادة الاتصال تلقائياً
      refetchOnReconnect: 'always',
      // Network mode
      networkMode: 'offlineFirst',
    },
    mutations: {
      // إعادة المحاولة مرة واحدة
      retry: 1,
      // Network mode
      networkMode: 'offlineFirst',
    },
  },
});

/**
 * Query Keys Factory
 * مفاتيح موحدة للـ queries
 */
export const queryKeys = {
  // DSH
  dsh: {
    all: ['dsh'] as const,
    orders: () => [...queryKeys.dsh.all, 'orders'] as const,
    order: (id: string) => [...queryKeys.dsh.orders(), id] as const,
    stores: () => [...queryKeys.dsh.all, 'stores'] as const,
    store: (id: string) => [...queryKeys.dsh.stores(), id] as const,
    products: (storeId: string) => [...queryKeys.dsh.all, 'products', storeId] as const,
    tracking: (orderId: string) => [...queryKeys.dsh.all, 'tracking', orderId] as const,
    quote: (params: Record<string, unknown>) => [...queryKeys.dsh.all, 'quote', params] as const,
  },

  // KNZ
  knz: {
    all: ['knz'] as const,
    listings: (filters?: Record<string, unknown>) => [...queryKeys.knz.all, 'listings', filters] as const,
    listing: (id: string) => [...queryKeys.knz.all, 'listing', id] as const,
    myListings: () => [...queryKeys.knz.all, 'my-listings'] as const,
    categories: () => [...queryKeys.knz.all, 'categories'] as const,
    favorites: () => [...queryKeys.knz.all, 'favorites'] as const,
    orders: () => [...queryKeys.knz.all, 'orders'] as const,
    messages: () => [...queryKeys.knz.all, 'messages'] as const,
  },

  // WLT
  wlt: {
    all: ['wlt'] as const,
    balance: () => [...queryKeys.wlt.all, 'balance'] as const,
    transactions: (filters?: Record<string, unknown>) => [...queryKeys.wlt.all, 'transactions', filters] as const,
    transaction: (id: string) => [...queryKeys.wlt.all, 'transaction', id] as const,
    paymentMethods: () => [...queryKeys.wlt.all, 'payment-methods'] as const,
  },

  // AMN
  amn: {
    all: ['amn'] as const,
    trips: () => [...queryKeys.amn.all, 'trips'] as const,
    trip: (id: string) => [...queryKeys.amn.trips(), id] as const,
    quote: (params: Record<string, unknown>) => [...queryKeys.amn.all, 'quote', params] as const,
  },

  // KWD
  kwd: {
    all: ['kwd'] as const,
    jobs: (filters?: Record<string, unknown>) => [...queryKeys.kwd.all, 'jobs', filters] as const,
    job: (id: string) => [...queryKeys.kwd.all, 'job', id] as const,
    applications: () => [...queryKeys.kwd.all, 'applications'] as const,
  },

  // ARB
  arb: {
    all: ['arb'] as const,
    offers: () => [...queryKeys.arb.all, 'offers'] as const,
    bookings: () => [...queryKeys.arb.all, 'bookings'] as const,
    booking: (id: string) => [...queryKeys.arb.bookings(), id] as const,
  },

  // ESF
  esf: {
    all: ['esf'] as const,
    requests: () => [...queryKeys.esf.all, 'requests'] as const,
    matches: () => [...queryKeys.esf.all, 'matches'] as const,
  },

  // MRF
  mrf: {
    all: ['mrf'] as const,
    reports: () => [...queryKeys.mrf.all, 'reports'] as const,
    report: (id: string) => [...queryKeys.mrf.reports(), id] as const,
    matches: (reportId: string) => [...queryKeys.mrf.all, 'matches', reportId] as const,
  },

  // SND
  snd: {
    all: ['snd'] as const,
    programs: () => [...queryKeys.snd.all, 'programs'] as const,
    requests: () => [...queryKeys.snd.all, 'requests'] as const,
  },

  // User
  user: {
    all: ['user'] as const,
    profile: () => [...queryKeys.user.all, 'profile'] as const,
    addresses: () => [...queryKeys.user.all, 'addresses'] as const,
    notifications: () => [...queryKeys.user.all, 'notifications'] as const,
  },
} as const;

/**
 * Invalidate queries helper
 * لإلغاء صلاحية الـ cache عند الحاجة
 */
export const invalidateQueries = {
  dsh: {
    all: () => queryClient.invalidateQueries({ queryKey: queryKeys.dsh.all }),
    orders: () => queryClient.invalidateQueries({ queryKey: queryKeys.dsh.orders() }),
    order: (id: string) => queryClient.invalidateQueries({ queryKey: queryKeys.dsh.order(id) }),
  },
  knz: {
    all: () => queryClient.invalidateQueries({ queryKey: queryKeys.knz.all }),
    listings: () => queryClient.invalidateQueries({ queryKey: ['knz', 'listings'] }),
    myListings: () => queryClient.invalidateQueries({ queryKey: queryKeys.knz.myListings() }),
  },
  wlt: {
    all: () => queryClient.invalidateQueries({ queryKey: queryKeys.wlt.all }),
    balance: () => queryClient.invalidateQueries({ queryKey: queryKeys.wlt.balance() }),
    transactions: () => queryClient.invalidateQueries({ queryKey: ['wlt', 'transactions'] }),
  },
  user: {
    all: () => queryClient.invalidateQueries({ queryKey: queryKeys.user.all }),
    profile: () => queryClient.invalidateQueries({ queryKey: queryKeys.user.profile() }),
  },
};

