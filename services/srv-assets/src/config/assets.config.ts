/**
 * ASSETS Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const ASSETS_CONFIG = {
  // Depreciation configuration
  DEPRECIATION_METHOD: process.env.VAR_ASSETS_DEPRECIATION_METHOD || 'straight_line', // straight_line, declining_balance
  DEPRECIATION_RUN_DAY: parseInt(process.env.VAR_ASSETS_DEPRECIATION_RUN_DAY || '1', 10), // Day of month

  // Default currency
  DEFAULT_CURRENCY: process.env.VAR_ASSETS_DEFAULT_CURRENCY || 'YER',
} as const;

export type AssetsConfig = typeof ASSETS_CONFIG;

