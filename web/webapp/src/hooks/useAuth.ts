/**
 * Authentication Hook
 */

import { useAuthStore } from '../store/authStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function useAuth() {
  const { user, token, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    // Check if token is expired (if needed)
    // For now, just check if token exists
    if (!token && isAuthenticated) {
      logout();
    }
  }, [token, isAuthenticated, logout]);

  const requireAuth = (redirectTo: string = '/login') => {
    if (!isAuthenticated) {
      router.push(redirectTo);
      return false;
    }
    return true;
  };

  return {
    user,
    token,
    isAuthenticated,
    logout,
    requireAuth,
  };
}

