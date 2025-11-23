import { create } from 'zustand';
import { User, LoginRequest, VerifyRequest, AuthResponse } from '../types';
import { apiClient } from '../services/api/client';
import { API_ENDPOINTS } from '../constants/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../../lib/tokens';


interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  // Actions
  login: (request: LoginRequest) => Promise<void>;
  verify: (request: VerifyRequest) => Promise<void>;
  logout: () => Promise<void>;
  quickLogin: () => Promise<void>;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  loadAuthState: () => Promise<void>;
  clearError: () => void;
}

const TOKEN_KEY = '@bthwani:auth_token';
const USER_KEY = '@bthwani:user';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (request: LoginRequest) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, request);
      set({ isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'فشل تسجيل الدخول',
      });
      throw error;
    }
  },

  verify: async (request: VerifyRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post<AuthResponse>(
        API_ENDPOINTS.AUTH.VERIFY,
        request,
      );
      const { token, user } = response;

      // Save to storage
      await AsyncStorage.setItem(TOKEN_KEY, token);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
      await apiClient.setAuthToken(token);

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'فشل التحقق من الرمز',
      });
      throw error;
    }
  },

  logout: async () => {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
      await AsyncStorage.removeItem(USER_KEY);
      await apiClient.clearAuthToken();
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        error: null,
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  quickLogin: async () => {
    set({ isLoading: true, error: null });
    try {
      const mockUser: User = {
        id: 'dev-user-001',
        phoneNumber: '777000000',
        name: 'مستخدم تجريبي',
        email: 'dev@bthwani.com',
      };
      const mockToken = 'dev-token-quick-login-' + Date.now();

      await AsyncStorage.setItem(TOKEN_KEY, mockToken);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(mockUser));
      await apiClient.setAuthToken(mockToken);

      set({
        user: mockUser,
        token: mockToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Quick login error:', error);
      set({
        isLoading: false,
        error: 'فشل الدخول السريع',
      });
    }
  },

  setUser: (user: User | null) => {
    set({ user });
    if (user) {
      AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  },

  setToken: (token: string | null) => {
    set({ token, isAuthenticated: !!token });
    if (token) {
      AsyncStorage.setItem(TOKEN_KEY, token);
      apiClient.setAuthToken(token);
    }
  },

  loadAuthState: async () => {
    set({ isLoading: true });
    try {
      const [token, userStr] = await Promise.all([
        AsyncStorage.getItem(TOKEN_KEY),
        AsyncStorage.getItem(USER_KEY),
      ]);

      if (token && userStr) {
        const user = JSON.parse(userStr);
        await apiClient.setAuthToken(token);
        set({
          token,
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Load auth state error:', error);
      set({ isLoading: false });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
