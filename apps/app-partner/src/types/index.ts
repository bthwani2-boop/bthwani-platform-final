import { colors } from '../../../lib/tokens';

/**
 * Common Types for Partner App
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
  user: Partner;
  refreshToken?: string;
}

export interface Partner {
  id: string;
  phoneNumber: string;
  name?: string;
  email?: string;
  avatar?: string;
  role?: 'OWNER' | 'MANAGER' | 'CASHIER' | 'MARKETER';
  storeId?: string;
  storeName?: string;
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
  Arb: undefined;
  Wlt: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Verify: { phoneNumber: string };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Orders: undefined;
  Store: undefined;
  Finance: undefined;
  Bookings: undefined;
  Profile: undefined;
};

export type DashboardStackParamList = {
  Dashboard: undefined;
  Stats: undefined;
  Analytics: undefined;
};

export type OrdersStackParamList = {
  OrdersList: undefined;
  OrderDetails: { orderId: string };
  OrderChat: { orderId: string };
  OrderNotes: { orderId: string };
};

export type StoreStackParamList = {
  StoreHome: undefined;
  Products: undefined;
  ProductDetails: { productId: string };
  ProductCreate: undefined;
  ProductEdit: { productId: string };
  Inventory: undefined;
  Zones: undefined;
  Policies: undefined;
  Slots: undefined;
};

export type FinanceStackParamList = {
  FinanceHome: undefined;
  Wallet: undefined;
  Transactions: undefined;
  Settlements: undefined;
  SettlementDetails: { settlementId: string };
};

export type BookingsStackParamList = {
  BookingsList: undefined;
  BookingDetails: { bookingId: string };
  BookingChat: { bookingId: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
  Settings: undefined;
  BankAccounts: undefined;
  Documents: undefined;
  Notifications: undefined;
};
