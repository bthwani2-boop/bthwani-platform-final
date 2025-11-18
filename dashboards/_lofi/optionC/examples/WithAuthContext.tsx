/**
 * مثال تكامل مع Auth Context
 * 
 * يوضح كيفية ربط Dashboard Hub Grid مع نظام المصادقة
 */

'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Shell } from '../index';

// Auth Context
interface AuthContextType {
  user: {
    id: string;
    roles: string[];
    locale: string;
  } | null;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

// Auth Provider
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthContextType['user']>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // جلب بيانات المستخدم من localStorage أو API
    const loadUser = async () => {
      try {
        // مثال: جلب من API
        // const response = await fetch('/api/auth/me');
        // const userData = await response.json();
        // setUser(userData);

        // مثال: جلب من localStorage
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Failed to load user:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    try {
      // مثال: تسجيل الدخول
      // const response = await fetch('/api/auth/login', {
      //   method: 'POST',
      //   body: JSON.stringify(credentials),
      // });
      // const userData = await response.json();
      // setUser(userData);
      // localStorage.setItem('user', JSON.stringify(userData));

      // مثال بيانات
      const mockUser = {
        id: 'user-123',
        roles: ['admin'],
        locale: 'ar',
      };
      setUser(mockUser);
      localStorage.setItem('user', JSON.stringify(mockUser));
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Dashboard Layout مع Auth
export function AuthenticatedDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const [currentHubId, setCurrentHubId] = useState<string | undefined>();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      const match = path.match(/\/dashboards\/([^/]+)/);
      if (match) {
        setCurrentHubId(match[1]);
      }
    }
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    // إعادة توجيه إلى صفحة تسجيل الدخول
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    return null;
  }

  return (
    <Shell
      userRoles={user.roles}
      locale={user.locale}
      currentHubId={currentHubId}
    >
      {children}
    </Shell>
  );
}

// مثال الاستخدام في _app.tsx أو layout.tsx
export function AppWithAuth({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AuthenticatedDashboardLayout>{children}</AuthenticatedDashboardLayout>
    </AuthProvider>
  );
}

