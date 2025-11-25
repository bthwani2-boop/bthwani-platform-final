import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserPreferences {
  /** المدينة المفضلة */
  preferredCity: string | null;
  /** العنوان الافتراضي */
  defaultAddressId: string | null;
  /** طريقة الدفع المفضلة */
  preferredPaymentMethod: 'cash' | 'wallet' | 'card' | null;
  /** اللغة المفضلة */
  preferredLanguage: 'ar' | 'en';
  /** الفئات المفضلة للمطاعم */
  favoriteFoodCategories: string[];
  /** المتاجر المفضلة */
  favoriteStoreIds: string[];
  /** فئات KNZ المفضلة */
  favoriteKnzCategories: string[];
}

interface UsagePatterns {
  /** أوقات الطلب الشائعة */
  orderTimes: { hour: number; count: number }[];
  /** أيام الطلب الشائعة */
  orderDays: { day: number; count: number }[];
  /** المتاجر الأكثر طلباً */
  topStores: { id: string; name: string; count: number }[];
  /** المنتجات الأكثر طلباً */
  topProducts: { id: string; name: string; count: number }[];
  /** متوسط قيمة الطلب */
  averageOrderValue: number;
}

interface SmartDefaultsState {
  /** تفضيلات المستخدم */
  preferences: UserPreferences;
  /** أنماط الاستخدام */
  usagePatterns: UsagePatterns;
  /** هل تم تحميل البيانات؟ */
  isLoaded: boolean;

  // Actions
  /** تحديث التفضيلات */
  updatePreferences: (updates: Partial<UserPreferences>) => void;
  /** تسجيل طلب جديد */
  recordOrder: (order: {
    storeId: string;
    storeName: string;
    products: { id: string; name: string }[];
    total: number;
  }) => void;
  /** الحصول على اقتراحات ذكية */
  getSmartSuggestions: () => {
    suggestedStores: string[];
    suggestedCategories: string[];
    isLunchTime: boolean;
    isDinnerTime: boolean;
  };
  /** مسح البيانات */
  clear: () => void;
}

const initialPreferences: UserPreferences = {
  preferredCity: null,
  defaultAddressId: null,
  preferredPaymentMethod: 'cash',
  preferredLanguage: 'ar',
  favoriteFoodCategories: [],
  favoriteStoreIds: [],
  favoriteKnzCategories: [],
};

const initialUsagePatterns: UsagePatterns = {
  orderTimes: [],
  orderDays: [],
  topStores: [],
  topProducts: [],
  averageOrderValue: 0,
};

export const useSmartDefaultsStore = create<SmartDefaultsState>()(
  persist(
    (set, get) => ({
      preferences: initialPreferences,
      usagePatterns: initialUsagePatterns,
      isLoaded: false,

      updatePreferences: (updates: Partial<UserPreferences>) => {
        set((state) => ({
          preferences: { ...state.preferences, ...updates },
        }));
      },

      recordOrder: (order) => {
        const now = new Date();
        const hour = now.getHours();
        const day = now.getDay();

        set((state) => {
          // تحديث أوقات الطلب
          const orderTimes = [...state.usagePatterns.orderTimes];
          const timeIndex = orderTimes.findIndex((t) => t.hour === hour);
          if (timeIndex >= 0) {
            orderTimes[timeIndex].count++;
          } else {
            orderTimes.push({ hour, count: 1 });
          }

          // تحديث أيام الطلب
          const orderDays = [...state.usagePatterns.orderDays];
          const dayIndex = orderDays.findIndex((d) => d.day === day);
          if (dayIndex >= 0) {
            orderDays[dayIndex].count++;
          } else {
            orderDays.push({ day, count: 1 });
          }

          // تحديث المتاجر الأكثر طلباً
          const topStores = [...state.usagePatterns.topStores];
          const storeIndex = topStores.findIndex((s) => s.id === order.storeId);
          if (storeIndex >= 0) {
            topStores[storeIndex].count++;
          } else {
            topStores.push({ id: order.storeId, name: order.storeName, count: 1 });
          }
          // ترتيب وأخذ أعلى 10
          topStores.sort((a, b) => b.count - a.count);
          const topStoresLimited = topStores.slice(0, 10);

          // تحديث المنتجات الأكثر طلباً
          const topProducts = [...state.usagePatterns.topProducts];
          order.products.forEach((product) => {
            const productIndex = topProducts.findIndex((p) => p.id === product.id);
            if (productIndex >= 0) {
              topProducts[productIndex].count++;
            } else {
              topProducts.push({ id: product.id, name: product.name, count: 1 });
            }
          });
          topProducts.sort((a, b) => b.count - a.count);
          const topProductsLimited = topProducts.slice(0, 20);

          // تحديث متوسط قيمة الطلب
          const totalOrders = orderTimes.reduce((sum, t) => sum + t.count, 0);
          const currentAvg = state.usagePatterns.averageOrderValue;
          const newAvg = ((currentAvg * (totalOrders - 1)) + order.total) / totalOrders;

          return {
            usagePatterns: {
              orderTimes,
              orderDays,
              topStores: topStoresLimited,
              topProducts: topProductsLimited,
              averageOrderValue: newAvg,
            },
          };
        });
      },

      getSmartSuggestions: () => {
        const { usagePatterns } = get();
        const now = new Date();
        const hour = now.getHours();

        // تحديد وقت الوجبة
        const isLunchTime = hour >= 11 && hour <= 14;
        const isDinnerTime = hour >= 18 && hour <= 22;

        // المتاجر المقترحة (أعلى 3)
        const suggestedStores = usagePatterns.topStores
          .slice(0, 3)
          .map((s) => s.id);

        // الفئات المقترحة بناءً على الوقت
        let suggestedCategories: string[] = [];
        if (isLunchTime) {
          suggestedCategories = ['restaurant', 'fast-food'];
        } else if (isDinnerTime) {
          suggestedCategories = ['restaurant', 'grocery'];
        } else {
          suggestedCategories = ['grocery', 'supermarket'];
        }

        return {
          suggestedStores,
          suggestedCategories,
          isLunchTime,
          isDinnerTime,
        };
      },

      clear: () => {
        set({
          preferences: initialPreferences,
          usagePatterns: initialUsagePatterns,
          isLoaded: false,
        });
      },
    }),
    {
      name: 'smart-defaults-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isLoaded = true;
        }
      },
    }
  )
);

