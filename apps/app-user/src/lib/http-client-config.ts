/**
 * HTTP Client Configuration for React Native
 * 
 * Configures the shared HTTP client for use in React Native apps
 * with AsyncStorage token management
 */

import { createHttpClient, setTokenProvider, type TokenProvider } from '@bthwani/http-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { colors } from '../../../lib/tokens';


const TOKEN_KEY = '@bthwani:auth_token';

/**
 * Get API base URL based on environment
 */
function getApiBaseUrl(): string {
  // Priority 1: Environment variable
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  
  // Priority 2: Expo dev server URL
  const expoDevServerUrl = process.env.EXPO_PUBLIC_DEV_SERVER_URL;
  if (expoDevServerUrl) {
    const ipMatch = expoDevServerUrl.match(/exp:\/\/([0-9.]+):/);
    if (ipMatch && ipMatch[1]) {
      return `http://${ipMatch[1]}:3000/api`;
    }
  }
  
  // Priority 3: Platform-specific defaults
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000/api';
  }
  
  // Default: localhost (iOS simulator)
  return __DEV__ ? 'http://localhost:3000/api' : 'https://api.bthwani.com';
}

/**
 * Token provider for React Native using AsyncStorage
 */
const tokenProvider: TokenProvider = {
  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('[HTTPClient] Failed to get token from AsyncStorage', error);
      return null;
    }
  },
  
  async getTraceId(): Promise<string | null> {
    // Generate trace ID for React Native
    // In production, this could come from a tracing library
    return `rn-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  },
};

/**
 * Configure HTTP client for React Native
 */
export function configureHttpClient(): void {
  // Set token provider
  setTokenProvider(tokenProvider);
  
  // Create and export configured client
  const client = createHttpClient({
    baseURL: getApiBaseUrl(),
    timeout: 30000,
  });
  
  // Export for use in services
  (global as any).__bthwani_http_client = client;
}

/**
 * Get configured HTTP client
 * Note: This is used internally by SDK clients
 * Services should use SDK clients directly (e.g., dshClient)
 */
export function getHttpClient() {
  return (global as any).__bthwani_http_client;
}

/**
 * Set auth token in AsyncStorage
 */
export async function setAuthToken(token: string): Promise<void> {
  try {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } catch (error) {
    console.error('[HTTPClient] Failed to save token to AsyncStorage', error);
  }
}

/**
 * Clear auth token from AsyncStorage
 */
export async function clearAuthToken(): Promise<void> {
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.error('[HTTPClient] Failed to remove token from AsyncStorage', error);
  }
}

/**
 * Get auth token from AsyncStorage
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.error('[HTTPClient] Failed to get token from AsyncStorage', error);
    return null;
  }
}

