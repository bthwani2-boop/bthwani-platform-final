/**
 * i18n Initialization - Production Ready
 * Initialize i18next for React components
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Basic translations (can be expanded later)
const resources = {
  ar: {
    translation: {
      // Common
      common: {
        loading: 'جاري التحميل...',
        error: 'حدث خطأ',
        retry: 'إعادة المحاولة',
        cancel: 'إلغاء',
        save: 'حفظ',
        delete: 'حذف',
        edit: 'تعديل',
        close: 'إغلاق',
        back: 'رجوع',
        next: 'التالي',
        previous: 'السابق',
        search: 'بحث',
        filter: 'فلترة',
        sort: 'ترتيب',
        refresh: 'تحديث',
      },
      // Dashboard
      dashboard: {
        title: 'لوحة التحكم',
        overview: 'نظرة عامة',
        stats: 'إحصائيات',
        recent: 'مؤخراً',
        all: 'الكل',
      },
      // Errors
      error: {
        accessDenied: 'تم رفض الوصول',
        notFound: 'غير موجود',
        serverError: 'خطأ في الخادم',
        networkError: 'خطأ في الشبكة',
      },
    },
  },
  en: {
    translation: {
      // Common
      common: {
        loading: 'Loading...',
        error: 'An error occurred',
        retry: 'Retry',
        cancel: 'Cancel',
        save: 'Save',
        delete: 'Delete',
        edit: 'Edit',
        close: 'Close',
        back: 'Back',
        next: 'Next',
        previous: 'Previous',
        search: 'Search',
        filter: 'Filter',
        sort: 'Sort',
        refresh: 'Refresh',
      },
      // Dashboard
      dashboard: {
        title: 'Dashboard',
        overview: 'Overview',
        stats: 'Statistics',
        recent: 'Recent',
        all: 'All',
      },
      // Errors
      error: {
        accessDenied: 'Access denied',
        notFound: 'Not found',
        serverError: 'Server error',
        networkError: 'Network error',
      },
    },
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'ar', // Default language
    fallbackLng: 'ar',
    interpolation: {
      escapeValue: false, // React already escapes
    },
    react: {
      useSuspense: false, // Disable suspense for Next.js compatibility
    },
    compatibilityJSON: 'v3',
  });

export default i18n;

