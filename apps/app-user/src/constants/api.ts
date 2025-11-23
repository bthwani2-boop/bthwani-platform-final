/**
 * API Configuration Constants
 * 
 * For development on physical device:
 * - Set EXPO_PUBLIC_API_URL environment variable with your computer's IP
 * - Find your IP: Windows: ipconfig | findstr IPv4
 * - Example: EXPO_PUBLIC_API_URL=http://192.168.1.100:3000/api
 * 
 * For Android emulator: use 10.0.2.2 instead of localhost
 * For iOS simulator: localhost works
 * For physical device: MUST use your computer's IP address
 */

import { Platform } from 'react-native';
import { colors } from '../../../lib/tokens';


const getDevApiUrl = (): string => {
  // Priority 1: Environment variable (most flexible)
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  
  // Priority 2: Try to get IP from Expo dev server (if available)
  // This will be set automatically when running expo start
  const expoDevServerUrl = process.env.EXPO_PUBLIC_DEV_SERVER_URL;
  if (expoDevServerUrl) {
    // Extract IP from expo dev server URL (e.g., exp://192.168.1.100:8081)
    const ipMatch = expoDevServerUrl.match(/exp:\/\/([0-9.]+):/);
    if (ipMatch && ipMatch[1]) {
      return `http://${ipMatch[1]}:3000/api`;
    }
  }
  
  // Priority 3: Platform-specific defaults
  // For Android emulator
  if (Platform.OS === 'android') {
    // Check if running on emulator (simplified check)
    return 'http://10.0.2.2:3000/api';
  }
  
  // Default: localhost (works for iOS simulator)
  return 'http://localhost:3000/api';
};

export const API_BASE_URL = __DEV__
  ? getDevApiUrl()
  : 'https://api.bthwani.com/api';

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/auth/login',
    VERIFY: '/auth/verify',
    PROFILE: '/auth/profile',
    REFRESH: '/auth/refresh',
  },
  // User Home
  USER: {
    HOME: '/user/home',
  },
  // DSH (Delivery & Shopping)
  DSH: {
    QUOTES: '/dls/quotes',
    ORDERS: '/dls/orders',
    ORDER_DETAILS: (id: string) => `/dls/orders/${id}`,
    ORDER_TRACKING: (id: string) => `/dls/orders/${id}/tracking`,
    ORDER_TIMELINE: (id: string) => `/dls/orders/${id}/timeline`,
    ORDER_ETA: (id: string) => `/dls/orders/${id}/eta`,
    ORDER_CANCEL: (id: string) => `/dls/orders/${id}/cancel`,
    ORDER_RECEIPT: (id: string) => `/dls/orders/${id}/receipt`,
    ORDER_FEEDBACK: (id: string) => `/dls/orders/${id}/feedback`,
    ORDER_CHAT: (id: string) => `/dls/orders/${id}/chat/messages`,
    ORDER_CHAT_SEND: (id: string) => `/dls/orders/${id}/chat/messages`,
    CHAT_READ_ACK: (id: string) => `/dls/orders/${id}/chat/read-ack`,
    ORDER_POD: (id: string) => `/dls/orders/${id}/pod/verify`,
    PICKUP_CLOSE: (id: string) => `/dls/orders/${id}/pickup/close`,
    ORDER_NOTES: (id: string) => `/dls/orders/${id}/notes`,
    ORDER_UPDATE: (id: string) => `/dls/orders/${id}`,
    REORDER: (id: string) => `/dls/orders/${id}/reorder`,
    SLOTS: '/dls/slots',
    CANCEL_REASONS: '/dls/cancel-reasons',
    PARTNER_POLICIES: (id: string) => `/dls/partners/${id}/policies`,
    PARTNER_ZONES: (id: string) => `/dls/partners/${id}/zones`,
    CATEGORIES: '/dls/categories',
    CATEGORY_DETAILS: (code: string) => `/dls/categories/${code}`,
    PARTNERS: '/dls/partners',
    PARTNER_DETAILS: (id: string) => `/dls/partners/${id}`,
    PRODUCTS: '/dls/products',
    PRODUCT_DETAILS: (id: string) => `/dls/products/${id}`,
  },
  // WLT (Wallet & Ledger)
  WLT: {
    WALLET: '/wlt/wallet',
    BALANCE: '/wlt/wallet/balance',
    TRANSACTIONS: '/wlt/wallet/transactions',
    PAYMENT_METHODS: '/wlt/wallet/payment-methods',
    INTENTS: '/wlt/intents',
    INTENT_DETAILS: (id: string) => `/wlt/intents/${id}`,
    INTENT_CONFIRM: (id: string) => `/wlt/intents/${id}/confirm`,
  },
  // KNZ (Marketplace)
  KNZ: {
    LISTINGS: '/knz/listings',
    LISTING_DETAILS: (id: string) => `/knz/listings/${id}`,
    LISTING_SEARCH: '/knz/listings/search',
    LISTING_CREATE: '/knz/listings',
    LISTING_UPDATE: (id: string) => `/knz/listings/${id}`,
    LISTING_REPORT: (id: string) => `/knz/listings/${id}/report`,
    MY_LISTINGS: '/knz/listings/my',
    ORDERS: '/knz/orders',
    SELLER_ORDERS: '/knz/orders/seller',
    CATEGORIES: '/knz/categories',
    FAVORITES: '/knz/favorites',
    MESSAGES: '/knz/messages',
    SELLER_MESSAGES: '/knz/messages/seller',
    CHAT_THREAD: (id: string) => `/knz/messages/${id}`,
  },
  // AMN (Safe Taxi)
  AMN: {
    QUOTES: '/amn/quotes',
    TRIPS: '/amn/trips',
    TRIP_DETAILS: (id: string) => `/amn/trips/${id}`,
    TRIP_TRACKING: (id: string) => `/amn/trips/${id}/tracking`,
    TRIP_RATE: (id: string) => `/amn/trips/${id}/rating`,
    TRIP_SOS: (id: string) => `/amn/trips/${id}/sos`,
    RIDES: '/amn/rides',
    PLACES: '/amn/places/suggestions',
  },
  // ARB (Escrow & Bookings)
  ARB: {
    OFFERS: '/arb/offers',
    BOOKINGS: '/arb/bookings',
    BOOKING_DETAILS: (id: string) => `/arb/bookings/${id}`,
    BOOKING_CHAT: (id: string) => `/arb/bookings/${id}/chat/messages`,
    ESCROW_STATUS: (id: string) => `/arb/bookings/${id}/escrow`,
  },
  // KWD (Jobs Platform)
  KWD: {
    SEARCH: '/kawader/search',
    DETAILS: (id: string) => `/kawader/${id}`,
    CREATE: '/kawader',
    REPORT: (id: string) => `/kawader/${id}/report`,
  },
  // MRF (Lost & Found)
  MRF: {
    REPORTS: '/mrf/reports',
    REPORT_DETAILS: (id: string) => `/mrf/reports/${id}`,
    MATCHES: (id: string) => `/mrf/reports/${id}/matches`,
    MATCH_DETAILS: (id: string) => `/mrf/matches/${id}`,
    CLAIMS: (id: string) => `/mrf/matches/${id}/claims`,
    MATCH_CHAT: (id: string) => `/mrf/matches/${id}/messages`,
  },
  // ESF (Blood Donation)
  ESF: {
    REQUESTS: '/esf/requests',
    MATCHES: '/esf/matches/inbox',
    MATCH_CHAT: (id: string) => `/esf/matches/${id}/messages`,
    AVAILABILITY: '/esf/me/availability',
  },
  // SND (On-demand Services)
  SND: {
    REQUESTS: '/snd/requests',
    REQUEST_DETAILS: (id: string) => `/snd/requests/${id}`,
    REQUEST_TRACKING: (id: string) => `/snd/requests/${id}/tracking`,
  },
  // Notifications
  NOTIFICATIONS: {
    CENTER: '/notifications',
    DETAILS: (id: string) => `/notifications/${id}`,
    SETTINGS: '/notifications/settings',
  },
  // Profile
  PROFILE: {
    PROFILE: '/profile',
    SETTINGS: '/profile/settings',
    ADDRESSES: '/profile/addresses',
    SUPPORT: '/profile/support',
  },
} as const;
