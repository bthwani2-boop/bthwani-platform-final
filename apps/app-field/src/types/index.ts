import { colors } from '../../../lib/tokens';

/**
 * Common Types for Field Agent App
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
  user: FieldAgent;
  refreshToken?: string;
}

export interface FieldAgent {
  id: string;
  phoneNumber: string;
  name?: string;
  email?: string;
  avatar?: string;
  role?: 'FIELD_AGENT' | 'SUPERVISOR';
  region?: string;
}

/**
 * Navigation Types
 */
export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
  Partner: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Verify: { phoneNumber: string };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Partners: undefined;
  Tasks: undefined;
  Profile: undefined;
};

export type DashboardStackParamList = {
  Dashboard: undefined;
  Stats: undefined;
};

export type PartnersStackParamList = {
  PartnersList: undefined;
  PartnerIntake: undefined;
  PartnerDetails: { partnerId: string };
  PartnerKYC: { partnerId: string };
  PartnerDocuments: { partnerId: string };
  PartnerStore: { partnerId: string };
  PartnerApprove: { partnerId: string };
};

export type TasksStackParamList = {
  TasksList: undefined;
  TaskDetails: { taskId: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
  Settings: undefined;
  Notifications: undefined;
};
