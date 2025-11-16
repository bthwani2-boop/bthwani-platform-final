/**
 * KNZ Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const KNZ_CONFIG = {
  // Listing configuration
  MAX_LISTING_IMAGES: parseInt(process.env.VAR_KNZ_MAX_LISTING_IMAGES || '10', 10),
  LISTING_EXPIRY_DAYS: parseInt(process.env.VAR_KNZ_LISTING_EXPIRY_DAYS || '90', 10),

  // Order configuration
  ORDER_TIMEOUT_MINUTES: parseInt(process.env.VAR_KNZ_ORDER_TIMEOUT_MINUTES || '30', 10),

  // Chat configuration
  CHAT_ENCRYPTION_KEY: process.env.VAR_KNZ_CHAT_ENCRYPTION_KEY || '',
  CHAT_RETENTION_DAYS: parseInt(process.env.VAR_KNZ_CHAT_RETENTION_DAYS || '30', 10),

  // Abuse reporting
  ABUSE_REPORT_THRESHOLD: parseInt(process.env.VAR_KNZ_ABUSE_REPORT_THRESHOLD || '3', 10),

  // Search configuration
  DEFAULT_SEARCH_LIMIT: parseInt(process.env.VAR_KNZ_DEFAULT_SEARCH_LIMIT || '20', 10),
  MAX_SEARCH_LIMIT: parseInt(process.env.VAR_KNZ_MAX_SEARCH_LIMIT || '100', 10),
} as const;

export type KnzConfig = typeof KNZ_CONFIG;

