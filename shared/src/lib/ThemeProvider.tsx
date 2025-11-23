'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface ThemeContextValue {
  isRTL: boolean;
  theme: 'light' | 'dark' | 'auto';
  radius: string;
  transitionDuration: number;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultRTL?: boolean;
  defaultTheme?: 'light' | 'dark' | 'auto';
  defaultRadius?: string;
  defaultTransitionDuration?: number;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  defaultRTL = true,
  defaultTheme = 'auto',
  defaultRadius = 'xl',
  defaultTransitionDuration = 150,
}) => {
  const [isRTL] = useState(defaultRTL);
  const [theme] = useState<'light' | 'dark' | 'auto'>(defaultTheme);
  const [radius] = useState(defaultRadius);
  const [transitionDuration] = useState(defaultTransitionDuration);

  useEffect(() => {
    // Apply RTL to document
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('dir', isRTL ? 'rtl' : 'ltr');

    // Apply theme class
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isRTL, theme]);

  const value: ThemeContextValue = {
    isRTL,
    theme,
    radius,
    transitionDuration,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
