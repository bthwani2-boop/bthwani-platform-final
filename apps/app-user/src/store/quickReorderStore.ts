import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DshOrder } from '../types/dsh';
import { dshService } from '../services/dsh/dshService';

interface QuickReorderState {
  /** آخر طلب قابل لإعادة الطلب */
  lastOrder: DshOrder | null;
  /** آخر 5 طلبات للمستخدم */
  recentOrders: DshOrder[];
  /** هل يمكن إعادة الطلب فوراً؟ */
  canQuickReorder: boolean;
  /** حالة التحميل */
  isLoading: boolean;
  /** رسالة الخطأ */
  error: string | null;

  // Actions
  /** تحديث آخر طلب */
  setLastOrder: (order: DshOrder) => void;
  /** تحديث قائمة الطلبات الأخيرة */
  setRecentOrders: (orders: DshOrder[]) => void;
  /** فحص إمكانية إعادة الطلب */
  checkReorderAvailability: () => Promise<boolean>;
  /** إعادة الطلب الفوري - نقرة واحدة */
  instantReorder: () => Promise<DshOrder | null>;
  /** مسح البيانات */
  clear: () => void;
}

export const useQuickReorderStore = create<QuickReorderState>()(
  persist(
    (set, get) => ({
      lastOrder: null,
      recentOrders: [],
      canQuickReorder: false,
      isLoading: false,
      error: null,

      setLastOrder: (order: DshOrder) => {
        set({ lastOrder: order });
        // فحص إمكانية إعادة الطلب
        get().checkReorderAvailability();
      },

      setRecentOrders: (orders: DshOrder[]) => {
        // حفظ آخر 5 طلبات مكتملة فقط
        const completedOrders = orders
          .filter((o) => o.status === 'completed' || o.status === 'delivered')
          .slice(0, 5);
        
        set({ recentOrders: completedOrders });
        
        // تعيين آخر طلب
        if (completedOrders.length > 0) {
          set({ lastOrder: completedOrders[0] });
          get().checkReorderAvailability();
        }
      },

      checkReorderAvailability: async () => {
        const { lastOrder } = get();
        
        if (!lastOrder) {
          set({ canQuickReorder: false });
          return false;
        }

        try {
          // فحص: هل المتجر مفتوح؟ هل المنتجات متوفرة؟
          // في الإنتاج، هذا سيكون API call
          // حالياً نفترض أنه متاح إذا كان الطلب حديثاً (أقل من 30 يوم)
          const orderDate = new Date(lastOrder.createdAt);
          const now = new Date();
          const daysDiff = Math.floor((now.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24));
          
          const canReorder = daysDiff <= 30;
          set({ canQuickReorder: canReorder });
          return canReorder;
        } catch (error) {
          set({ canQuickReorder: false });
          return false;
        }
      },

      instantReorder: async () => {
        const { lastOrder, canQuickReorder } = get();
        
        if (!lastOrder || !canQuickReorder) {
          set({ error: 'لا يمكن إعادة الطلب حالياً' });
          return null;
        }

        set({ isLoading: true, error: null });

        try {
          // استدعاء API لإعادة الطلب
          const newOrder = await dshService.reorder(lastOrder.id);
          
          set({ isLoading: false });
          return newOrder;
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'فشل إعادة الطلب',
          });
          throw error;
        }
      },

      clear: () => {
        set({
          lastOrder: null,
          recentOrders: [],
          canQuickReorder: false,
          isLoading: false,
          error: null,
        });
      },
    }),
    {
      name: 'quick-reorder-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        lastOrder: state.lastOrder,
        recentOrders: state.recentOrders,
      }),
    }
  )
);

