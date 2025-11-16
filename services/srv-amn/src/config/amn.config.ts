/**
 * AMN Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const AMN_CONFIG = {
  // Pricing configuration
  DEFAULT_BASE_FARE_YER: parseInt(process.env.VAR_AMN_DEFAULT_BASE_FARE_YER || '5000', 10),
  DEFAULT_PER_KM_RATE_YER: parseInt(process.env.VAR_AMN_DEFAULT_PER_KM_RATE_YER || '1000', 10),
  DEFAULT_MIN_FARE_YER: parseInt(process.env.VAR_AMN_DEFAULT_MIN_FARE_YER || '3000', 10),

  // Quote configuration
  QUOTE_EXPIRY_MINUTES: parseInt(process.env.VAR_AMN_QUOTE_EXPIRY_MINUTES || '5', 10),

  // Matching configuration
  MAX_MATCH_RADIUS_KM: parseInt(process.env.VAR_AMN_MAX_MATCH_RADIUS_KM || '10', 10),
  MATCH_BATCH_SIZE: parseInt(process.env.VAR_AMN_MATCH_BATCH_SIZE || '10', 10),

  // Trip configuration
  MAX_TRIP_DURATION_HOURS: parseInt(process.env.VAR_AMN_MAX_TRIP_DURATION_HOURS || '24', 10),

  // SOS configuration
  SOS_RESPONSE_TIMEOUT_SECONDS: parseInt(process.env.VAR_AMN_SOS_RESPONSE_TIMEOUT_SECONDS || '300', 10),
} as const;

export type AmnConfig = typeof AMN_CONFIG;

