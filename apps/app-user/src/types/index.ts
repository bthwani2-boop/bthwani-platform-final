import { colors } from '../../../lib/tokens';

/**
 * Common Types
 */

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ErrorResponse {
  message: string;
  code?: string;
  status: number;
  details?: any;
}

/**
 * Auth Types
 */
export interface LoginRequest {
  phoneNumber: string;
}

export interface VerifyRequest {
  phoneNumber: string;
  code: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  refreshToken?: string;
}

export interface User {
  id: string;
  phoneNumber: string;
  name?: string;
  email?: string;
  avatar?: string;
}

/**
 * Service Types
 */
export type ServiceCode =
  | 'DSH'
  | 'KNZ'
  | 'AMN'
  | 'WLT'
  | 'ARB'
  | 'KWD'
  | 'MRF'
  | 'ESF'
  | 'SND';

export interface Service {
  code: ServiceCode;
  name: string;
  nameAr: string;
  icon?: string;
  enabled: boolean;
}

/**
 * Navigation Types
 */
export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
  Dsh: undefined;
  Knz: undefined;
  Wlt: undefined;
  Amn: undefined;
  Arb: undefined;
  Kwd: undefined;
  Mrf: undefined;
  Esf: undefined;
  Snd: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Verify: { phoneNumber: string };
};

export type MainTabParamList = {
  Home: undefined;
  Orders: undefined;
  Wallet: undefined;
  Profile: undefined;
  Notifications: undefined;
};

export type ProfileStackParamList = {
  ProfileMain: undefined;
  Settings: undefined;
  Addresses: undefined;
  Support: undefined;
};

export type NotificationsStackParamList = {
  NotificationsList: undefined;
  NotificationDetails: { notificationId: string };
};

export type DshStackParamList = {
  DshHome: undefined;
  DshStoresList: undefined;
  DshStoreDetails: { storeId: string };
  DshQuickOrder: undefined;
  DshOrders: undefined;
  DshOrderDetails: { orderId: string };
  DshCheckout: undefined;
  DshTracking: { orderId: string };
  DshChat: { orderId: string };
  DshQuote: {
    partnerId: string;
    items?: Array<{ productId: string; quantity: number }>;
    deliveryAddressId?: string;
    channel?: 'platform' | 'pickup' | 'partner';
  };
  DshTimeline: { orderId: string };
  DshNotes: { orderId: string };
  DshReceipt: { orderId: string };
  DshFeedback: { orderId: string };
  DshPod: { orderId: string };
  DshPickupClose: { orderId: string };
  DshOrderUpdate: { orderId: string };
  DshReorder: { orderId: string };
  DshCategories: undefined;
  DshProducts: { categoryCode?: string; partnerId?: string };
  DshPartnerDetails: { partnerId: string };
  DshCart: undefined;
  DshPayment: { orderId: string; intentId?: string };
  DshEta: { orderId: string };
};

export type KnzStackParamList = {
  KnzHome: undefined;
  KnzCategories: undefined;
  KnzSearch: undefined;
  KnzListingDetails: { listingId: string };
  KnzCreateListing: undefined;
  KnzEditListing: { listingId: string };
  KnzCreateOrder: { listingId: string };
  KnzOrders: undefined;
  KnzSellerOrders: undefined;
  KnzMessages: undefined;
  KnzSellerMessages: undefined;
  KnzChatThread: { threadId: string };
  KnzFavorites: undefined;
  KnzMyListings: undefined;
  KnzSellerPerformance: undefined;
};

export type WltStackParamList = {
  WltWallet: undefined;
  WltTransactions: undefined;
  WltPaymentMethods: undefined;
  WltPaymentIntent: { intentId: string; orderId?: string };
};

export type AmnStackParamList = {
  AmnQuote: undefined;
  AmnTrips: undefined;
  AmnTripDetails: { tripId: string };
  AmnTripTracking: { tripId: string };
  AmnTripRate: { tripId: string };
  AmnRides: undefined;
};

export type ArbStackParamList = {
  ArbOffers: undefined;
  ArbBookings: undefined;
  ArbBookingDetails: { bookingId: string };
  ArbChat: { bookingId: string };
  ArbEscrowStatus: { bookingId: string };
};

export type KwdStackParamList = {
  KwdSearch: undefined;
  KwdDetails: { jobId: string };
  KwdCreate: undefined;
};

export type MrfStackParamList = {
  MrfReports: undefined;
  MrfReportDetails: { reportId: string };
  MrfMatches: { reportId: string };
  MrfMatchDetails: { matchId: string };
  MrfChat: { matchId: string };
  MrfCreateReport: undefined;
};

export type EsfStackParamList = {
  EsfRequest: undefined;
  EsfMatches: undefined;
  EsfChat: { matchId: string };
  EsfAvailability: undefined;
};

export type SndStackParamList = {
  SndRequest: undefined;
  SndTracking: { requestId: string };
};

// Re-export home types
export * from './home';
