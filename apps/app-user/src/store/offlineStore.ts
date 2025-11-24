/**
 * Offline Store
 * إدارة البيانات المخزنة للاستخدام بدون إنترنت
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface CachedData {
  /** البيانات المخزنة */
  data: any;
  /** وقت التخزين */
  cachedAt: number;
  /** مدة الصلاحية (مللي ثانية) */
  ttl: number;
}

interface PendingAction {
  /** معرف العملية */
  id: string;
  /** نوع العملية */
  type: string;
  /** البيانات */
  payload: any;
  /** وقت الإنشاء */
  createdAt: number;
  /** عدد محاولات الإعادة */
  retryCount: number;
}

interface OfflineState {
  /** البيانات المخزنة */
  cache: Record<string, CachedData>;
  /** العمليات المعلقة */
  pendingActions: PendingAction[];
  /** هل يتم المزامنة؟ */
  isSyncing: boolean;

  // Cache Actions
  setCache: (key: string, data: any, ttl?: number) => void;
  getCache: <T>(key: string) => T | null;
  clearCache: (key?: string) => void;
  isExpired: (key: string) => boolean;

  // Pending Actions
  addPendingAction: (type: string, payload: any) => string;
  removePendingAction: (id: string) => void;
  getPendingActions: () => PendingAction[];
  incrementRetryCount: (id: string) => void;

  // Sync
  setSyncing: (isSyncing: boolean) => void;
}

const DEFAULT_TTL = 1000 * 60 * 30; // 30 دقيقة
const MAX_RETRY_COUNT = 3;

export const useOfflineStore = create<OfflineState>()(
  persist(
    (set, get) => ({
      cache: {},
      pendingActions: [],
      isSyncing: false,

      // Cache Actions
      setCache: (key: string, data: any, ttl = DEFAULT_TTL) => {
        set((state) => ({
          cache: {
            ...state.cache,
            [key]: {
              data,
              cachedAt: Date.now(),
              ttl,
            },
          },
        }));
      },

      getCache: <T>(key: string): T | null => {
        const { cache, isExpired } = get();
        const cached = cache[key];

        if (!cached) return null;
        if (isExpired(key)) {
          // حذف البيانات المنتهية الصلاحية
          set((state) => {
            const newCache = { ...state.cache };
            delete newCache[key];
            return { cache: newCache };
          });
          return null;
        }

        return cached.data as T;
      },

      clearCache: (key?: string) => {
        if (key) {
          set((state) => {
            const newCache = { ...state.cache };
            delete newCache[key];
            return { cache: newCache };
          });
        } else {
          set({ cache: {} });
        }
      },

      isExpired: (key: string): boolean => {
        const { cache } = get();
        const cached = cache[key];
        if (!cached) return true;
        return Date.now() - cached.cachedAt > cached.ttl;
      },

      // Pending Actions
      addPendingAction: (type: string, payload: any): string => {
        const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const action: PendingAction = {
          id,
          type,
          payload,
          createdAt: Date.now(),
          retryCount: 0,
        };

        set((state) => ({
          pendingActions: [...state.pendingActions, action],
        }));

        return id;
      },

      removePendingAction: (id: string) => {
        set((state) => ({
          pendingActions: state.pendingActions.filter((a) => a.id !== id),
        }));
      },

      getPendingActions: (): PendingAction[] => {
        const { pendingActions } = get();
        return pendingActions.filter((a) => a.retryCount < MAX_RETRY_COUNT);
      },

      incrementRetryCount: (id: string) => {
        set((state) => ({
          pendingActions: state.pendingActions.map((a) =>
            a.id === id ? { ...a, retryCount: a.retryCount + 1 } : a
          ),
        }));
      },

      // Sync
      setSyncing: (isSyncing: boolean) => {
        set({ isSyncing });
      },
    }),
    {
      name: 'offline-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        cache: state.cache,
        pendingActions: state.pendingActions,
      }),
    }
  )
);

/**
 * Cache Keys
 * مفاتيح موحدة للـ cache
 */
export const CACHE_KEYS = {
  // User
  USER_PROFILE: 'user:profile',
  USER_ADDRESSES: 'user:addresses',

  // DSH
  DSH_ORDERS: 'dsh:orders',
  DSH_STORES: 'dsh:stores',
  DSH_CATEGORIES: 'dsh:categories',

  // KNZ
  KNZ_CATEGORIES: 'knz:categories',
  KNZ_MY_LISTINGS: 'knz:my-listings',
  KNZ_FAVORITES: 'knz:favorites',

  // WLT
  WLT_BALANCE: 'wlt:balance',
  WLT_TRANSACTIONS: 'wlt:transactions',

  // AMN
  AMN_TRIPS: 'amn:trips',
} as const;

/**
 * Pending Action Types
 */
export const PENDING_ACTION_TYPES = {
  // DSH
  CREATE_ORDER: 'dsh:create-order',
  CANCEL_ORDER: 'dsh:cancel-order',
  SUBMIT_FEEDBACK: 'dsh:submit-feedback',

  // KNZ
  CREATE_LISTING: 'knz:create-listing',
  UPDATE_LISTING: 'knz:update-listing',
  SEND_MESSAGE: 'knz:send-message',

  // WLT
  // (معظم عمليات المحفظة تتطلب اتصال)

  // AMN
  REQUEST_TRIP: 'amn:request-trip',
  CANCEL_TRIP: 'amn:cancel-trip',
} as const;

