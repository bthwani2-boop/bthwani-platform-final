/**
 * TypeScript types for Web App
 */

/**
 * Service modes
 */
export type ServiceMode =
  | 'full'
  | 'browse_only'
  | 'info_only'
  | 'search_details_only'
  | 'embedded_only'
  | 'hidden';

/**
 * Locale type
 */
export type Locale = 'ar' | 'en';

/**
 * API Response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  message?: string;
  code?: string;
}

/**
 * API Error response
 */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

/**
 * Pagination
 */
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}

/**
 * User
 */
export interface User {
  id: string;
  phone: string;
  name?: string;
  email?: string;
  locale?: Locale;
}

/**
 * Order (DSH)
 */
export interface Order {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Service feature configuration
 */
export interface ServiceFeature {
  mode: ServiceMode;
  enabled: boolean;
}
