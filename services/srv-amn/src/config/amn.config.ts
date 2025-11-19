/**
 * AMN Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

/**
 * AMN Service Configuration
 *
 * All runtime variables should be defined in RUNTIME_VARS_CATALOG.csv
 * and accessed via RuntimeVariablesService with proper scoping (Zone > City > Region > Global).
 *
 * These defaults are fallbacks only when runtime vars are not available.
 */
export const AMN_CONFIG = {
  // Pricing configuration (SSOT: base=300, per_min=20, min=600 for Sanaa)
  BASE_FARE_YER: parseInt(process.env.VAR_AMN_BASE_FARE_YER || '300', 10),
  PER_MIN_RATE_YER: parseInt(process.env.VAR_AMN_PER_MIN_RATE_YER || '20', 10),
  MIN_FARE_YER: parseInt(process.env.VAR_AMN_MIN_FARE_YER || '600', 10),

  // Pricing slabs per km (SSOT: 0-5:80, 5-10:70, 10-15:60, >15:55)
  SLAB_0_5_KM_RATE_YER: parseInt(process.env.VAR_AMN_SLAB_0_5_KM_RATE_YER || '80', 10),
  SLAB_5_10_KM_RATE_YER: parseInt(process.env.VAR_AMN_SLAB_5_10_KM_RATE_YER || '70', 10),
  SLAB_10_15_KM_RATE_YER: parseInt(process.env.VAR_AMN_SLAB_10_15_KM_RATE_YER || '60', 10),
  SLAB_15_PLUS_KM_RATE_YER: parseInt(process.env.VAR_AMN_SLAB_15_PLUS_KM_RATE_YER || '55', 10),

  // Night surcharge (SSOT: +10% from 20:00-06:00)
  NIGHT_SURCHARGE_PCT: parseInt(process.env.VAR_AMN_NIGHT_SURCHARGE_PCT || '10', 10),
  NIGHT_START_HOUR: parseInt(process.env.VAR_AMN_NIGHT_START_HOUR || '20', 10),
  NIGHT_END_HOUR: parseInt(process.env.VAR_AMN_NIGHT_END_HOUR || '6', 10),

  // Waiting fee (SSOT: 25 YER/min after 3 minutes)
  WAITING_FEE_PER_MIN_YER: parseInt(process.env.VAR_AMN_WAITING_FEE_PER_MIN_YER || '25', 10),
  WAITING_FREE_MINUTES: parseInt(process.env.VAR_AMN_WAITING_FREE_MINUTES || '3', 10),

  // Cancel fee (SSOT: 200 YER after 3 minutes)
  CANCEL_FEE_YER: parseInt(process.env.VAR_AMN_CANCEL_FEE_YER || '200', 10),
  CANCEL_FREE_WINDOW_MINUTES: parseInt(process.env.VAR_AMN_CANCEL_FREE_WINDOW_MINUTES || '3', 10),

  // Quote configuration
  QUOTE_EXPIRY_MINUTES: parseInt(process.env.VAR_AMN_QUOTE_EXPIRY_MINUTES || '5', 10),

  // Matching configuration
  MAX_MATCH_RADIUS_KM: parseInt(process.env.VAR_AMN_MAX_MATCH_RADIUS_KM || '10', 10),
  MATCH_BATCH_SIZE: parseInt(process.env.VAR_AMN_MATCH_BATCH_SIZE || '10', 10),

  // Trip configuration
  MAX_TRIP_DURATION_HOURS: parseInt(process.env.VAR_AMN_MAX_TRIP_DURATION_HOURS || '24', 10),

  // SOS configuration
  SOS_RESPONSE_TIMEOUT_SECONDS: parseInt(
    process.env.VAR_AMN_SOS_RESPONSE_TIMEOUT_SECONDS || '300',
    10,
  ),

  // Negotiation (SSOT: 2 rounds, 90s timeout, 80-120% range)
  NEGOTIATION_MAX_ROUNDS: parseInt(process.env.VAR_AMN_NEGOTIATION_MAX_ROUNDS || '2', 10),
  NEGOTIATION_ROUND_TIMEOUT_SECONDS: parseInt(
    process.env.VAR_AMN_NEGOTIATION_ROUND_TIMEOUT_SECONDS || '90',
    10,
  ),
  NEGOTIATION_MIN_PCT: parseInt(process.env.VAR_AMN_NEGOTIATION_MIN_PCT || '80', 10),
  NEGOTIATION_MAX_PCT: parseInt(process.env.VAR_AMN_NEGOTIATION_MAX_PCT || '120', 10),
} as const;

export type AmnConfig = typeof AMN_CONFIG;
