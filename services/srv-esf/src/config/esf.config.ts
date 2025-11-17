/**
 * ESF Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const ESF_CONFIG = {
  // Matching configuration
  MAX_RADIUS_KM: parseInt(process.env.VAR_ESF_MAX_RADIUS_KM || '50', 10),
  MATCH_BATCH_SIZE: parseInt(process.env.VAR_ESF_MATCH_BATCH_SIZE || '10', 10),

  // Request configuration
  REQUEST_EXPIRY_HOURS: parseInt(process.env.VAR_ESF_REQUEST_EXPIRY_HOURS || '24', 10),

  // Notification configuration
  EMERGENCY_NOTIFICATION_TIMEOUT_SECONDS: parseInt(
    process.env.VAR_ESF_EMERGENCY_NOTIFICATION_TIMEOUT_SECONDS || '60',
    10,
  ),

  // Chat configuration
  CHAT_ENCRYPTION_KEY: process.env.VAR_ESF_CHAT_ENCRYPTION_KEY || '',
  CHAT_RETENTION_DAYS: parseInt(process.env.VAR_ESF_CHAT_RETENTION_DAYS || '30', 10),
} as const;

export type EsfConfig = typeof ESF_CONFIG;

