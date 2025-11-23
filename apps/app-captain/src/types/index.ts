import { colors } from '../../../lib/tokens';

/**
 * Common Types for Captain App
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
  user: Captain;
  refreshToken?: string;
}

export interface Captain {
  id: string;
  phoneNumber: string;
  name?: string;
  email?: string;
  avatar?: string;
  vehicleId?: string;
  vehicleType?: string;
  availability?: 'online' | 'offline' | 'busy';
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
  Amn: undefined;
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
  Trips: undefined;
  Earnings: undefined;
  Profile: undefined;
};

export type DashboardStackParamList = {
  Dashboard: undefined;
  Stats: undefined;
  Availability: undefined;
};

export type OrdersStackParamList = {
  OrdersList: undefined;
  OrderDetails: { orderId: string };
  OrderTracking: { orderId: string };
  OrderChat: { orderId: string };
};

export type TripsStackParamList = {
  TripsList: undefined;
  TripDetails: { tripId: string };
  TripTracking: { tripId: string };
  TripSOS: { tripId: string };
};

export type EarningsStackParamList = {
  EarningsHome: undefined;
  Wallet: undefined;
  Transactions: undefined;
  Settlements: undefined;
  SettlementDetails: { settlementId: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
  Settings: undefined;
  Vehicle: undefined;
  Notifications: undefined;
};
