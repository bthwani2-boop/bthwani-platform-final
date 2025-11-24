/**
 * DSH Feature Module
 * خدمة التسوق والتوصيل
 * 
 * هذا الـ module يجمع كل ما يتعلق بـ DSH في مكان واحد
 */

// Types
export * from '../../types/dsh';

// Store
export { useDshStore } from '../../store/dshStore';

// Hooks (React Query)
export * from '../../hooks/queries/useDshQueries';

// Service
export { dshService } from '../../services/dsh/dshService';

// Constants
export const DSH_CONFIG = {
  /** الحد الأقصى للأصناف في السلة */
  MAX_CART_ITEMS: 50,
  /** الحد الأدنى للطلب (ر.ي) */
  MIN_ORDER_AMOUNT: 1000,
  /** وقت التوصيل الافتراضي (دقيقة) */
  DEFAULT_DELIVERY_TIME: 30,
  /** فترة صلاحية التسعير (دقيقة) */
  QUOTE_VALIDITY_MINUTES: 15,
  /** فترة إعادة جلب التتبع (مللي ثانية) */
  TRACKING_REFETCH_INTERVAL: 10000,
} as const;

// Order Status Helpers
export const DSH_ORDER_STATUS = {
  PENDING: 'pending',
  QUOTE_REQUESTED: 'quote_requested',
  QUOTE_RECEIVED: 'quote_received',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  READY: 'ready',
  PICKED_UP: 'picked_up',
  IN_TRANSIT: 'in_transit',
  DELIVERED: 'delivered',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REJECTED: 'rejected',
} as const;

export const isActiveOrder = (status: string): boolean => {
  const activeStatuses = [
    DSH_ORDER_STATUS.PENDING,
    DSH_ORDER_STATUS.QUOTE_REQUESTED,
    DSH_ORDER_STATUS.QUOTE_RECEIVED,
    DSH_ORDER_STATUS.CONFIRMED,
    DSH_ORDER_STATUS.PREPARING,
    DSH_ORDER_STATUS.READY,
    DSH_ORDER_STATUS.PICKED_UP,
    DSH_ORDER_STATUS.IN_TRANSIT,
  ];
  return activeStatuses.includes(status as any);
};

export const isCompletedOrder = (status: string): boolean => {
  return status === DSH_ORDER_STATUS.DELIVERED || status === DSH_ORDER_STATUS.COMPLETED;
};

export const isCancelledOrder = (status: string): boolean => {
  return status === DSH_ORDER_STATUS.CANCELLED || status === DSH_ORDER_STATUS.REJECTED;
};

export const getOrderProgress = (status: string): number => {
  const progressMap: Record<string, number> = {
    [DSH_ORDER_STATUS.PENDING]: 10,
    [DSH_ORDER_STATUS.QUOTE_REQUESTED]: 15,
    [DSH_ORDER_STATUS.QUOTE_RECEIVED]: 20,
    [DSH_ORDER_STATUS.CONFIRMED]: 30,
    [DSH_ORDER_STATUS.PREPARING]: 50,
    [DSH_ORDER_STATUS.READY]: 65,
    [DSH_ORDER_STATUS.PICKED_UP]: 75,
    [DSH_ORDER_STATUS.IN_TRANSIT]: 85,
    [DSH_ORDER_STATUS.DELIVERED]: 100,
    [DSH_ORDER_STATUS.COMPLETED]: 100,
  };
  return progressMap[status] || 0;
};

