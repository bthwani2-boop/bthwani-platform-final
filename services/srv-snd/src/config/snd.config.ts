/**
 * SND Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const SND_CONFIG = {
  // Request configuration - only specialized requests supported
  // INSTANT_REQUEST_TIMEOUT_MINUTES removed - instant requests migrated to DSH Thwani
  SPECIALIZED_REQUEST_TIMEOUT_HOURS: parseInt(
    process.env.VAR_SND_SPECIALIZED_REQUEST_TIMEOUT_HOURS || '24',
    10,
  ),

  // Pricing configuration
  DEFAULT_BASE_FARE_YER: parseInt(process.env.VAR_SND_DEFAULT_BASE_FARE_YER || '5000', 10),
  DEFAULT_PER_KM_RATE_YER: parseInt(process.env.VAR_SND_DEFAULT_PER_KM_RATE_YER || '1000', 10),

  // Proof-of-close configuration removed - migrated to DSH Thwani as "ثواني" category

  // Chat configuration
  CHAT_ENCRYPTION_KEY: process.env.VAR_SND_CHAT_ENCRYPTION_KEY || '',
  CHAT_RETENTION_DAYS: parseInt(process.env.VAR_SND_CHAT_RETENTION_DAYS || '30', 10),

  // Routing configuration
  ROUTING_MAX_RADIUS_KM: parseInt(process.env.VAR_SND_ROUTING_MAX_RADIUS_KM || '10', 10),
} as const;

export type SndConfig = typeof SND_CONFIG;
