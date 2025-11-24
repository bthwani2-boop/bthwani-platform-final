/**
 * Types for Home Screen Components
 * أنواع البيانات لمكونات الشاشة الرئيسية
 */

/**
 * Store - متجر للعرض في الـ Carousel
 */
export interface Store {
  id: string;
  name: string;
  nameAr: string;
  image?: string;
  category: StoreCategory;
  rating: number;
  deliveryTime: string;
  deliveryFee: number;
  distance: string;
  isOpen: boolean;
  hasPromo?: boolean;
  promoText?: string;
}

export type StoreCategory = 'restaurant' | 'grocery' | 'supermarket' | 'pharmacy';

/**
 * KNZ Listing - إعلان للعرض في الـ Carousel
 */
export interface KnzListingPreview {
  id: string;
  title: string;
  titleAr: string;
  price: number;
  currency: string;
  image?: string;
  location: string;
  locationAr: string;
  category: string;
  categoryAr: string;
  createdAt: string;
  sellerName?: string;
  isNegotiable?: boolean;
  isFeatured?: boolean;
}

/**
 * Quick Action - إجراء سريع في الشاشة الرئيسية
 */
export interface QuickAction {
  code: string;
  icon: string;
  label: string;
  labelAr: string;
  color: string;
  variant?: string;
  onPress: () => void;
}

/**
 * Service Card - بطاقة خدمة
 */
export interface ServiceCard {
  code: string;
  icon: string;
  label: string;
  labelAr: string;
  color: string;
  description?: string;
  descriptionAr?: string;
  badge?: string;
}

/**
 * FAB Action - إجراء الزر العائم
 */
export interface FABAction {
  id: string;
  icon: string;
  label: string;
  labelAr: string;
  onPress: () => void;
  color?: string;
}

/**
 * Smart Suggestion - اقتراح ذكي
 */
export interface SmartSuggestion {
  type: 'store' | 'category' | 'product' | 'listing';
  id: string;
  title: string;
  titleAr: string;
  subtitle?: string;
  subtitleAr?: string;
  image?: string;
  reason: SuggestionReason;
}

export type SuggestionReason = 
  | 'frequent_order'
  | 'time_based'
  | 'location_based'
  | 'trending'
  | 'promo'
  | 'new';

/**
 * Active Order Summary - ملخص الطلب النشط
 */
export interface ActiveOrderSummary {
  id: string;
  orderNumber: string;
  storeName: string;
  storeNameAr: string;
  status: OrderStatusType;
  progress: number;
  estimatedTime: string;
  itemCount: number;
}

export type OrderStatusType = 
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'completed'
  | 'cancelled';

/**
 * Reorder Item - عنصر إعادة الطلب
 */
export interface ReorderItem {
  orderId: string;
  storeName: string;
  storeNameAr: string;
  storeImage?: string;
  itemsSummary: string;
  total: number;
  currency: string;
  estimatedTime: string;
  lastOrderedAt: string;
  canReorder: boolean;
}

/**
 * Home Section - قسم في الشاشة الرئيسية
 */
export interface HomeSection {
  id: string;
  type: HomeSectionType;
  title: string;
  titleAr: string;
  priority: number;
  visible: boolean;
  data?: unknown;
}

export type HomeSectionType =
  | 'active_order'
  | 'quick_reorder'
  | 'quick_actions'
  | 'nearby_stores'
  | 'knz_featured'
  | 'secondary_services'
  | 'community';

/**
 * Click Budget - ميزانية النقرات
 * يُستخدم لتتبع عدد النقرات المطلوبة للوصول لكل وظيفة
 */
export interface ClickBudget {
  action: string;
  targetClicks: number;
  maxClicks: number;
  currentPath: string[];
}

/**
 * Service Priority - أولوية الخدمة (80/15/5)
 */
export type ServicePriority = 'primary' | 'secondary' | 'community';

export const SERVICE_PRIORITIES: Record<string, ServicePriority> = {
  DSH: 'primary',
  KNZ: 'primary',
  WLT: 'primary',
  AMN: 'secondary',
  KWD: 'secondary',
  ARB: 'secondary',
  ESF: 'community',
  MRF: 'community',
  SND: 'community',
};

/**
 * Click Budget Targets - أهداف ميزانية النقرات
 */
export const CLICK_BUDGET_TARGETS: Record<string, ClickBudget> = {
  DSH_REORDER: {
    action: 'إعادة طلب DSH',
    targetClicks: 1,
    maxClicks: 1,
    currentPath: ['Home', 'QuickReorderCard'],
  },
  DSH_NEW_ORDER: {
    action: 'طلب DSH جديد',
    targetClicks: 2,
    maxClicks: 3,
    currentPath: ['Home', 'Store', 'Cart/Checkout'],
  },
  KNZ_BROWSE: {
    action: 'تصفح KNZ',
    targetClicks: 2,
    maxClicks: 2,
    currentPath: ['Home', 'KNZ Home'],
  },
  KNZ_CREATE_LISTING: {
    action: 'إنشاء إعلان KNZ',
    targetClicks: 2,
    maxClicks: 3,
    currentPath: ['Home', 'FAB/KNZ', 'Create Form'],
  },
  WLT_VIEW_BALANCE: {
    action: 'عرض رصيد المحفظة',
    targetClicks: 1,
    maxClicks: 1,
    currentPath: ['Tab: Wallet'],
  },
  AMN_BOOK_RIDE: {
    action: 'حجز تاكسي',
    targetClicks: 2,
    maxClicks: 3,
    currentPath: ['Home', 'AMN', 'Confirm'],
  },
  KWD_SEARCH_JOBS: {
    action: 'البحث عن وظائف',
    targetClicks: 2,
    maxClicks: 3,
    currentPath: ['Home', 'KWD', 'Search'],
  },
  COMMUNITY_ACCESS: {
    action: 'الوصول لخدمات المجتمع',
    targetClicks: 2,
    maxClicks: 3,
    currentPath: ['Home', 'Community Hub'],
  },
};

