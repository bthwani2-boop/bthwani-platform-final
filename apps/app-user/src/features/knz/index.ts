/**
 * KNZ Feature Module
 * السوق الإلكتروني
 * 
 * هذا الـ module يجمع كل ما يتعلق بـ KNZ في مكان واحد
 */

// Types
export * from '../../types/knz';

// Store
export { useKnzStore } from '../../store/knzStore';

// Hooks (React Query)
export * from '../../hooks/queries/useKnzQueries';

// Service
export { knzService } from '../../services/knz/knzService';

// Constants
export const KNZ_CONFIG = {
  /** الحد الأقصى للصور في الإعلان */
  MAX_LISTING_IMAGES: 10,
  /** الحد الأقصى لطول العنوان */
  MAX_TITLE_LENGTH: 100,
  /** الحد الأقصى لطول الوصف */
  MAX_DESCRIPTION_LENGTH: 2000,
  /** فترة صلاحية الإعلان (يوم) */
  LISTING_VALIDITY_DAYS: 30,
  /** عدد الإعلانات في الصفحة */
  LISTINGS_PER_PAGE: 20,
} as const;

// Listing Status
export const KNZ_LISTING_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  SOLD: 'sold',
  ARCHIVED: 'archived',
  REPORTED: 'reported',
} as const;

// Order Status
export const KNZ_ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PAID: 'paid',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  DISPUTED: 'disputed',
} as const;

// Categories (Main)
export const KNZ_CATEGORIES = [
  { id: 'electronics', nameAr: 'إلكترونيات', nameEn: 'Electronics', icon: '📱' },
  { id: 'vehicles', nameAr: 'سيارات', nameEn: 'Vehicles', icon: '🚗' },
  { id: 'real-estate', nameAr: 'عقارات', nameEn: 'Real Estate', icon: '🏠' },
  { id: 'fashion', nameAr: 'أزياء', nameEn: 'Fashion', icon: '👕' },
  { id: 'home', nameAr: 'منزل وحديقة', nameEn: 'Home & Garden', icon: '🏡' },
  { id: 'jobs', nameAr: 'وظائف', nameEn: 'Jobs', icon: '💼' },
  { id: 'services', nameAr: 'خدمات', nameEn: 'Services', icon: '🔧' },
  { id: 'other', nameAr: 'أخرى', nameEn: 'Other', icon: '📦' },
] as const;

// Helpers
export const isActiveListing = (status: string): boolean => {
  return status === KNZ_LISTING_STATUS.ACTIVE;
};

export const canEditListing = (status: string): boolean => {
  return status === KNZ_LISTING_STATUS.DRAFT || status === KNZ_LISTING_STATUS.ACTIVE;
};

export const formatPrice = (price: number, currency = 'ر.ي'): string => {
  return `${price.toLocaleString('ar-YE')} ${currency}`;
};

export const getTimeAgo = (dateString: string, locale: 'ar' | 'en' = 'ar'): string => {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (locale === 'ar') {
    if (diffHours < 1) return 'الآن';
    if (diffHours < 24) return `منذ ${diffHours} ساعة`;
    if (diffDays === 1) return 'أمس';
    if (diffDays < 7) return `منذ ${diffDays} أيام`;
    if (diffDays < 30) return `منذ ${Math.floor(diffDays / 7)} أسبوع`;
    return `منذ ${Math.floor(diffDays / 30)} شهر`;
  } else {
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return `${Math.floor(diffDays / 30)}mo ago`;
  }
};

