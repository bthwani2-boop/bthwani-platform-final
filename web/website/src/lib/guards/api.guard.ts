/**
 * API Guards
 * Guards for API calls and error handling
 */

export interface ApiError {
  code: string;
  message: string;
  status?: number;
}

/**
 * Guard to validate API response
 */
export function isValidApiResponse<T = unknown>(
  response: unknown,
): response is { success: boolean; data?: T } {
  if (!response || typeof response !== 'object') {
    return false;
  }
  const obj = response as Record<string, unknown>;
  return 'success' in obj && typeof obj.success === 'boolean';
}

/**
 * Guard to safely parse API error
 */
export function parseApiError(error: unknown): ApiError {
  if (error instanceof Error) {
    return {
      code: 'UNKNOWN_ERROR',
      message: error.message || 'An unknown error occurred',
    };
  }

  if (typeof error === 'object' && error !== null) {
    const err = error as Record<string, unknown>;
    return {
      code: (typeof err.code === 'string' ? err.code : 'UNKNOWN_ERROR') || 'UNKNOWN_ERROR',
      message:
        (typeof err.message === 'string'
          ? err.message
          : typeof err.detail === 'string'
            ? err.detail
            : 'An unknown error occurred') || 'An unknown error occurred',
      status:
        typeof err.status === 'number'
          ? err.status
          : typeof err.statusCode === 'number'
            ? err.statusCode
            : undefined,
    };
  }

  return {
    code: 'UNKNOWN_ERROR',
    message: 'An unknown error occurred',
  };
}

/**
 * Guard to safely execute API call with error handling
 */
export async function safeApiCall<T>(
  apiCall: () => Promise<T>,
  onError?: (error: ApiError) => void,
): Promise<{ success: boolean; data?: T; error?: ApiError }> {
  try {
    const data = await apiCall();
    return { success: true, data };
  } catch (error) {
    const apiError = parseApiError(error);
    if (onError) {
      onError(apiError);
    }
    return { success: false, error: apiError };
  }
}
