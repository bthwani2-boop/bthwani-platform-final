/**
 * API Utility Functions
 */

import { AxiosError } from 'axios';

/**
 * Extract error message from API error
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    // Try to get error message from response
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.response?.data?.error) {
      return error.response.data.error;
    }
    // Fallback to status text
    if (error.response?.statusText) {
      return error.response.statusText;
    }
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unknown error occurred';
}

/**
 * Get error code from API error
 */
export function getErrorCode(error: unknown): string | null {
  if (error instanceof AxiosError) {
    if (error.response?.data?.code) {
      return error.response.data.code;
    }
    // Generate error code from status
    if (error.response?.status) {
      return `ERR_${error.response.status}`;
    }
  }
  
  return null;
}

/**
 * Check if error is network error
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    return !error.response;
  }
  return false;
}

/**
 * Check if error is timeout
 */
export function isTimeoutError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    return error.code === 'ECONNABORTED' || error.message.includes('timeout');
  }
  return false;
}

