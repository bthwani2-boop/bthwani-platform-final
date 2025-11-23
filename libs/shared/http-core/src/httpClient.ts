/**
 * Unified HTTP Client for BThwani Platform
 *
 * This client is used as a mutator by orval-generated API clients.
 * It provides a single point of configuration for:
 * - Authorization (Bearer tokens)
 * - Idempotency keys
 * - Trace IDs
 * - Error handling
 * - Request/Response interceptors
 */

import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosError,
  AxiosResponse,
} from 'axios';

/**
 * Configuration interface for the HTTP client
 */
export interface HttpClientConfig {
  baseURL?: string;
  timeout?: number;
  headers?: Record<string, string>;
}

/**
 * Token provider interface - to be implemented by each platform
 */
export interface TokenProvider {
  getToken(): string | null | Promise<string | null>;
  getTraceId?(): string | null | Promise<string | null>;
}

/**
 * Global token provider - should be set by each app
 */
let tokenProvider: TokenProvider | null = null;

/**
 * Set the token provider for the HTTP client
 */
export function setTokenProvider(provider: TokenProvider): void {
  tokenProvider = provider;
}

/**
 * Generate an idempotency key for a request
 */
function generateIdempotencyKey(): string {
  return `idempotency-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Determine if an idempotency key should be attached to the request
 */
function shouldAttachIdempotencyKey(config: AxiosRequestConfig): boolean {
  const method = config.method?.toLowerCase();
  return ['post', 'put', 'patch', 'delete'].includes(method || '');
}

/**
 * Get the base URL from environment or config
 */
function getBaseURL(config?: HttpClientConfig): string {
  if (config?.baseURL) {
    return config.baseURL;
  }
  
  // Try environment variables (different per platform)
  if (typeof process !== 'undefined') {
    if (process.env.NEXT_PUBLIC_API_BASE_URL) {
      return process.env.NEXT_PUBLIC_API_BASE_URL;
    }
    if (process.env.EXPO_PUBLIC_API_BASE_URL) {
      return process.env.EXPO_PUBLIC_API_BASE_URL;
    }
    if (process.env.API_BASE_URL) {
      return process.env.API_BASE_URL;
    }
  }
  
  // Default to production API
  return 'https://api.bthwani.com';
}

/**
 * Create a configured HTTP client instance
 */
export function createHttpClient(config?: HttpClientConfig): AxiosInstance {
  const client = axios.create({
    baseURL: getBaseURL(config),
    timeout: config?.timeout ?? 30000,
    headers: {
      'Content-Type': 'application/json',
      ...config?.headers,
    },
  });

  // Request interceptor
  client.interceptors.request.use(
    async (requestConfig) => {
      // Add Authorization token
      if (tokenProvider) {
        const token = await tokenProvider.getToken();
        if (token) {
          requestConfig.headers = requestConfig.headers ?? {};
          requestConfig.headers.Authorization = `Bearer ${token}`;
        }
      }

      // Add Idempotency-Key for unsafe methods
      if (shouldAttachIdempotencyKey(requestConfig)) {
        requestConfig.headers = requestConfig.headers ?? {};
        if (!requestConfig.headers['Idempotency-Key']) {
          requestConfig.headers['Idempotency-Key'] = generateIdempotencyKey();
        }
      }

      // Add X-Trace-Id if available
      if (tokenProvider?.getTraceId) {
        const traceId = await tokenProvider.getTraceId();
        if (traceId) {
          requestConfig.headers = requestConfig.headers ?? {};
          requestConfig.headers['X-Trace-Id'] = traceId;
        }
      }

      return requestConfig;
    },
    (error) => {
      return Promise.reject(error);
    },
  );

  // Response interceptor
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    async (error: AxiosError) => {
      const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

      // Handle 401 Unauthorized
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        const enhancedError = error as AxiosError & {
          action?: string;
          code?: string;
        };
        enhancedError.action = 'CLEAR_SESSION_AND_REDIRECT_TO_LOGIN';
        enhancedError.code = 'UNAUTHORIZED';

        if (
          typeof console !== 'undefined' &&
          process.env.NODE_ENV !== 'production'
        ) {
          console.warn('[httpClient] 401 Unauthorized - Session cleared');
        }

        return Promise.reject(enhancedError);
      }

      // Handle 403 Forbidden
      if (error.response?.status === 403) {
        const enhancedError = error as AxiosError & {
          code?: string;
          message?: string;
        };
        enhancedError.code = 'FORBIDDEN';
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data: any = error.response?.data;
        enhancedError.message = data?.message || 'Access denied';

        if (
          typeof console !== 'undefined' &&
          process.env.NODE_ENV !== 'production'
        ) {
          console.warn('[httpClient] 403 Forbidden - Access denied');
        }

        return Promise.reject(enhancedError);
      }

      // Handle 429 Rate Limit
      if (error.response?.status === 429) {
        const retryAfter = error.response.headers?.['retry-after'];
        const enhancedError = error as AxiosError & {
          code?: string;
          retryAfter?: string;
        };
        enhancedError.code = 'RATE_LIMIT_EXCEEDED';
        enhancedError.retryAfter = Array.isArray(retryAfter)
          ? retryAfter[0]
          : retryAfter;

        return Promise.reject(enhancedError);
      }

      // Handle 5xx Server Errors
      if (error.response?.status && error.response.status >= 500) {
        const enhancedError = error as AxiosError & {
          code?: string;
          message?: string;
        };
        enhancedError.code = 'SERVER_ERROR';
        enhancedError.message =
          'An error occurred on the server. Please try again later.';

        if (typeof console !== 'undefined') {
          const logData = {
            status: error.response.status,
            url: error.config?.url,
            method: error.config?.method,
            timestamp: new Date().toISOString(),
          };
          console.error('[httpClient] 5xx Server Error:', logData);
        }

        return Promise.reject(enhancedError);
      }

      // Handle network errors
      if (!error.response) {
        const enhancedError = error as AxiosError & {
          code?: string;
          message?: string;
        };
        enhancedError.code = 'NETWORK_ERROR';
        enhancedError.message =
          'Network error. Please check your connection.';

        return Promise.reject(enhancedError);
      }

      return Promise.reject(error);
    },
  );

  return client;
}

/**
 * Default Axios instance used by the platform.
 * Keeps compatibility with existing imports:
 *   import { httpClient } from '@bthwani/http-core';
 */
const axiosClient = createHttpClient();

/**
 * Axios instance (for existing code that expects an AxiosInstance)
 */
export const httpClient: AxiosInstance = axiosClient;

/**
 * Mutator function used by orval-generated clients.
 * It receives AxiosRequestConfig and returns response data.
 */
export const httpClientMutator = async <T = unknown>(
  config: AxiosRequestConfig,
): Promise<T> => {
  const response: AxiosResponse<T> = await axiosClient.request<T>(config);
  return response.data;
};

/**
 * Export the axios types for use in generated clients
 */
export type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
};

