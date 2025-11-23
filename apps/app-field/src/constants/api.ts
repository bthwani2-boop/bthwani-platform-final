import { colors } from '../../../lib/tokens';

/**
 * API Configuration Constants for Field Agent App
 */

export const API_BASE_URL = __DEV__ ? 'http://localhost:3000/api' : 'https://api.bthwani.com/api';

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/auth/login',
    VERIFY: '/auth/verify',
    PROFILE: '/auth/profile',
    REFRESH: '/auth/refresh',
  },
  // Field Agent Dashboard
  FIELD: {
    DASHBOARD: '/field/dashboard',
    STATS: '/field/stats',
    PROFILE: '/field/profile',
    SETTINGS: '/field/settings',
  },
  // Partner Onboarding
  PARTNER: {
    INTAKE: '/field/partners/intake',
    CREATE: '/field/partners',
    UPDATE: (id: string) => `/field/partners/${id}`,
    DETAILS: (id: string) => `/field/partners/${id}`,
    LIST: '/field/partners',
    KYC: (id: string) => `/field/partners/${id}/kyc`,
    DOCUMENTS: (id: string) => `/field/partners/${id}/documents`,
    DOCUMENT_UPLOAD: (id: string) => `/field/partners/${id}/documents/upload`,
    VERIFY: (id: string) => `/field/partners/${id}/verify`,
    APPROVE: (id: string) => `/field/partners/${id}/approve`,
    REJECT: (id: string) => `/field/partners/${id}/reject`,
    STORE_CREATE: (id: string) => `/field/partners/${id}/store`,
    STORE_UPDATE: (partnerId: string, storeId: string) =>
      `/field/partners/${partnerId}/store/${storeId}`,
  },
  // Notifications
  NOTIFICATIONS: {
    CENTER: '/notifications',
    DETAILS: (id: string) => `/notifications/${id}`,
    SETTINGS: '/notifications/settings',
  },
} as const;
