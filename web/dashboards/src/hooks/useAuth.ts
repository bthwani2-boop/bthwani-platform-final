/**
 * Authentication Hook - Production Ready
 *
 * Hook للحصول على بيانات المستخدم والمصادقة
 * مع Error handling و Retry logic محسّن
 */

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { apiGet, apiPost, ApiClientError } from '@/lib/api-client';

interface User {
  id: string;
  email: string;
  name: string;
  roles: string[];
  locale?: string;
}

interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: Error | null;
  login: (credentials: {
    email: string;
    password?: string;
    phone?: string;
    otp?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const router = useRouter();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const userData = await apiGet<User>('/api/auth/me', {
        retries: 2,
        retryDelay: 1000,
      });

      setUser(userData);
    } catch (err) {
      const apiError = err instanceof ApiClientError ? err : new Error('Failed to load user');

      // Don't set error for 401 (unauthorized) - user just needs to login
      if (err instanceof ApiClientError && err.status === 401) {
        setUser(null);
      } else {
        setError(apiError);
        setUser(null);
        console.error('Failed to load user:', apiError);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(
    async (credentials: { email?: string; password?: string; phone?: string; otp?: string }) => {
      try {
        setError(null);
        setIsLoading(true);

        const userData = await apiPost<User>('/api/auth/login', credentials, {
          retries: 1,
          retryDelay: 500,
        });

        setUser(userData);

        // Store token in localStorage if provided
        if (userData && 'token' in userData) {
          localStorage.setItem('auth_token', (userData as any).token);
        }

        router.refresh();
      } catch (err) {
        const apiError = err instanceof ApiClientError ? err : new Error('Login failed');
        setError(apiError);
        console.error('Login error:', apiError);
        throw apiError;
      } finally {
        setIsLoading(false);
      }
    },
    [router],
  );

  const logout = useCallback(async () => {
    try {
      setError(null);

      await apiPost(
        '/api/auth/logout',
        {},
        {
          retries: 1,
          retryDelay: 500,
        },
      );

      // Clear local storage
      localStorage.removeItem('auth_token');
      localStorage.removeItem('dashboard_pinned');
      localStorage.removeItem('dashboard_recent');

      setUser(null);
      router.push('/login');
    } catch (err) {
      // Even if logout fails, clear local state
      localStorage.removeItem('auth_token');
      localStorage.removeItem('dashboard_pinned');
      localStorage.removeItem('dashboard_recent');
      setUser(null);
      router.push('/login');
      console.error('Logout error:', err);
    }
  }, [router]);

  const refreshUser = useCallback(async () => {
    await loadUser();
  }, [loadUser]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
    login,
    logout,
    refreshUser,
    clearError,
  };
}
