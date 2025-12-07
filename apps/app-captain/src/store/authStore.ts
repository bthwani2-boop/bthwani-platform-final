import { create } from 'zustand';
import { Captain, LoginRequest, VerifyRequest, AuthResponse } from '../types';
import { apiClient } from '../services/api/client';
import { API_ENDPOINTS } from '../constants/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AxiosError } from 'axios';


interface AuthState {
  user: Captain | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  // Actions
  login: (request: LoginRequest) => Promise<void>;
  verify: (request: VerifyRequest) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: Captain | null) => void;
  setToken: (token: string | null) => void;
  loadAuthState: () => Promise<void>;
  clearError: () => void;
}

const TOKEN_KEY = '@bthwani:auth_token';
const USER_KEY = '@bthwani:captain';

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
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      set({
        isLoading: false,
        error: axiosError.response?.data?.message || 'فشل تسجيل الدخول',
      });
      throw error;
    }
  },

  verify: async (request: VerifyRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post<AuthResponse>(API_ENDPOINTS.AUTH.VERIFY, request);
      const { token, user } = response;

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
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      set({
        isLoading: false,
        error: axiosError.response?.data?.message || 'فشل التحقق من الرمز',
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

  setUser: (user: Captain | null) => {
    set({ user });
    if (user) {
      AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  },

  setToken: (token: string | null) => {
    set({ token });
    if (token) {
      AsyncStorage.setItem(TOKEN_KEY, token);
      apiClient.setAuthToken(token);
    }
  },

  loadAuthState: async () => {
    set({ isLoading: true });
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      const userStr = await AsyncStorage.getItem(USER_KEY);

      if (token && userStr) {
        const user = JSON.parse(userStr) as Captain;
        await apiClient.setAuthToken(token);
        set({
          user,
          token,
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
