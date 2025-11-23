import { colors } from '../../../lib/tokens';

/**
 * API Configuration Constants for Captain App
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
  // Captain Dashboard
  CAPTAIN: {
    DASHBOARD: '/captain/dashboard',
    STATS: '/captain/stats',
    PROFILE: '/captain/profile',
    SETTINGS: '/captain/settings',
    AVAILABILITY: '/captain/availability',
    VEHICLE: '/captain/vehicle',
  },
  // DSH (Delivery & Shopping) - Captain endpoints
  DSH: {
    ORDERS: '/dls/orders/captain',
    ORDER_DETAILS: (id: string) => `/dls/orders/${id}`,
    ORDER_ACCEPT: (id: string) => `/dls/orders/${id}/accept`,
    ORDER_REJECT: (id: string) => `/dls/orders/${id}/reject`,
    ORDER_PICKUP: (id: string) => `/dls/orders/${id}/pickup`,
    ORDER_DELIVER: (id: string) => `/dls/orders/${id}/deliver`,
    ORDER_TRACKING: (id: string) => `/dls/orders/${id}/tracking`,
    ORDER_CHAT: (id: string) => `/dls/orders/${id}/chat/messages`,
    ORDER_CHAT_SEND: (id: string) => `/dls/orders/${id}/chat/messages`,
    ORDER_POD: (id: string) => `/dls/orders/${id}/pod/verify`,
    ORDER_ETA: (id: string) => `/dls/orders/${id}/eta`,
  },
  // AMN (Safe Taxi) - Captain endpoints
  AMN: {
    TRIPS: '/amn/trips/captain',
    TRIP_DETAILS: (id: string) => `/amn/trips/${id}`,
    TRIP_ACCEPT: (id: string) => `/amn/trips/${id}/accept`,
    TRIP_REJECT: (id: string) => `/amn/trips/${id}/reject`,
    TRIP_START: (id: string) => `/amn/trips/${id}/start`,
    TRIP_COMPLETE: (id: string) => `/amn/trips/${id}/complete`,
    TRIP_TRACKING: (id: string) => `/amn/trips/${id}/tracking`,
    TRIP_SOS: (id: string) => `/amn/trips/${id}/sos`,
    QUOTES: '/amn/quotes',
  },
  // WLT (Wallet & Ledger) - Captain endpoints
  WLT: {
    WALLET: '/wlt/wallet',
    BALANCE: '/wlt/wallet/balance',
    TRANSACTIONS: '/wlt/wallet/transactions',
    EARNINGS: '/wlt/earnings',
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
