/**
 * MRF Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const MRF_CONFIG = {
  // Matching configuration
  MATCH_THRESHOLD: parseFloat(process.env.VAR_MRF_MATCH_THRESHOLD || '0.6'),
  MAX_MATCH_AGE_DAYS: parseInt(process.env.VAR_MRF_MAX_MATCH_AGE_DAYS || '90', 10),
  MAX_MATCH_CANDIDATES: parseInt(process.env.VAR_MRF_MAX_MATCH_CANDIDATES || '50', 10),

  // Report configuration
  REPORT_EXPIRY_DAYS: parseInt(process.env.VAR_MRF_REPORT_EXPIRY_DAYS || '90', 10),

  // Chat configuration
  CHAT_ENCRYPTION_KEY: process.env.VAR_MRF_CHAT_ENCRYPTION_KEY || '',
  CHAT_RETENTION_DAYS: parseInt(process.env.VAR_MRF_CHAT_RETENTION_DAYS || '30', 10),

  // Matching algorithm weights
  MATCH_WEIGHTS: {
    DESCRIPTION: 0.4,
    LOCATION: 0.3,
    DATE: 0.3,
  },

  // Location matching
  MAX_DISTANCE_KM: 50, // Maximum distance for location matching
} as const;

export type MrfConfig = typeof MRF_CONFIG;

