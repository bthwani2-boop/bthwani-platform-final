/**
 * WLT Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const WLT_CONFIG = {
  // Account configuration
  DEFAULT_CURRENCY: process.env.VAR_WLT_DEFAULT_CURRENCY || 'YER',
  MIN_BALANCE: parseInt(process.env.VAR_WLT_MIN_BALANCE || '0', 10),

  // Hold configuration
  DEFAULT_HOLD_DURATION_HOURS: parseInt(
    process.env.VAR_WLT_DEFAULT_HOLD_DURATION_HOURS || '24',
    10,
  ),
  MAX_HOLD_DURATION_HOURS: parseInt(process.env.VAR_WLT_MAX_HOLD_DURATION_HOURS || '168', 10), // 7 days

  // Settlement configuration
  SETTLEMENT_BATCH_SIZE: parseInt(process.env.VAR_WLT_SETTLEMENT_BATCH_SIZE || '100', 10),
  SETTLEMENT_FREQUENCY_HOURS: parseInt(process.env.VAR_WLT_SETTLEMENT_FREQUENCY_HOURS || '24', 10),

  // Reconciliation configuration
  RECONCILIATION_TOLERANCE: parseFloat(process.env.VAR_WLT_RECONCILIATION_TOLERANCE || '0.01'),

  // Idempotency configuration
  IDEMPOTENCY_TTL_HOURS: parseInt(process.env.VAR_WLT_IDEMPOTENCY_TTL_HOURS || '24', 10),
} as const;

export type WltConfig = typeof WLT_CONFIG;
