/**
 * Hook to read runtime variables
 * 
 * In production, these would be fetched from the control panel API
 * For now, we use environment variables or defaults
 */

import { useMemo } from 'react';
import type { ServiceMode } from '../types';

/**
 * Get runtime variable value
 */
export function useRuntimeVar(key: string, defaultValue: string): string {
  return useMemo(() => {
    // In production, fetch from API
    // For now, use environment variable or default
    // Next.js exposes NEXT_PUBLIC_* env vars to the client at build time
    const envKey = `NEXT_PUBLIC_${key}`;
    // Access via process.env (Next.js replaces these at build time)
    // @ts-ignore - process.env is available
    const value = typeof process !== 'undefined' && process.env?.[envKey];
    return value || defaultValue;
  }, [key, defaultValue]);
}

/**
 * Get service feature mode
 */
export function useServiceMode(service: string): ServiceMode {
  const mode = useRuntimeVar(
    `VAR_WEBAPP_FEATURE_${service.toUpperCase()}_MODE`,
    getDefaultServiceMode(service)
  );
  
  return mode as ServiceMode;
}

/**
 * Get default service mode
 */
function getDefaultServiceMode(service: string): ServiceMode {
  const defaults: Record<string, ServiceMode> = {
    DSH: 'full',
    KNZ: 'browse_only',
    AMN: 'info_only',
    KWD: 'search_details_only',
    MRF: 'full',
    ESF: 'full',
    SND: 'full',
    ARB: 'full',
    WLT: 'embedded_only',
  };
  
  return defaults[service.toUpperCase()] || 'hidden';
}

/**
 * Check if service is enabled
 */
export function useServiceEnabled(service: string): boolean {
  const mode = useServiceMode(service);
  return mode !== 'hidden';
}

