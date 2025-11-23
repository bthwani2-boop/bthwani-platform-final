import { colors } from '../../../lib/tokens';

/**
 * API Configuration Constants for Partner App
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
  // Partner Dashboard
  PARTNER: {
    DASHBOARD: '/partner/dashboard',
    STATS: '/partner/stats',
    PROFILE: '/partner/profile',
    SETTINGS: '/partner/settings',
    BANK_ACCOUNTS: '/partner/bank-accounts',
    DOCUMENTS: '/partner/documents',
  },
  // DSH (Delivery & Shopping) - Partner endpoints
  DSH: {
    ORDERS: '/dls/orders/partner',
    ORDER_DETAILS: (id: string) => `/dls/orders/${id}`,
    ORDER_UPDATE: (id: string) => `/dls/orders/${id}`,
    ORDER_ACCEPT: (id: string) => `/dls/orders/${id}/accept`,
    ORDER_REJECT: (id: string) => `/dls/orders/${id}/reject`,
    ORDER_PREPARE: (id: string) => `/dls/orders/${id}/prepare`,
    ORDER_READY: (id: string) => `/dls/orders/${id}/ready`,
    ORDER_DISPATCH: (id: string) => `/dls/orders/${id}/dispatch`,
    ORDER_CANCEL: (id: string) => `/dls/orders/${id}/cancel`,
    ORDER_CHAT: (id: string) => `/dls/orders/${id}/chat/messages`,
    ORDER_CHAT_SEND: (id: string) => `/dls/orders/${id}/chat/messages`,
    PRODUCTS: '/dls/products/partner',
    PRODUCT_CREATE: '/dls/products',
    PRODUCT_UPDATE: (id: string) => `/dls/products/${id}`,
    PRODUCT_DELETE: (id: string) => `/dls/products/${id}`,
    CATEGORIES: '/dls/categories',
    INVENTORY: '/dls/inventory',
    INVENTORY_UPDATE: (id: string) => `/dls/inventory/${id}`,
    ZONES: '/dls/zones',
    ZONE_UPDATE: (id: string) => `/dls/zones/${id}`,
    POLICIES: '/dls/policies',
    POLICY_UPDATE: (id: string) => `/dls/policies/${id}`,
    SLOTS: '/dls/slots',
    SLOT_UPDATE: (id: string) => `/dls/slots/${id}`,
    ANALYTICS: '/dls/analytics',
    SETTLEMENTS: '/dls/settlements',
    SETTLEMENT_DETAILS: (id: string) => `/dls/settlements/${id}`,
  },
  // WLT (Wallet & Ledger) - Partner endpoints
  WLT: {
    WALLET: '/wlt/wallet',
    BALANCE: '/wlt/wallet/balance',
    TRANSACTIONS: '/wlt/wallet/transactions',
    SETTLEMENTS: '/wlt/settlements',
    SETTLEMENT_DETAILS: (id: string) => `/wlt/settlements/${id}`,
  },
  // Notifications
  NOTIFICATIONS: {
    CENTER: '/notifications',
    DETAILS: (id: string) => `/notifications/${id}`,
    SETTINGS: '/notifications/settings',
  },
} as const;
