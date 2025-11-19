/**
 * DSH Service Configuration
 *
 * Service-specific configuration constants and defaults.
 * Runtime variables are read from environment with safe defaults.
 */

export const DSH_CONFIG = {
  // Order configuration
  ORDER_TIMEOUT_MINUTES: parseInt(process.env.VAR_DSH_ORDER_TIMEOUT_MINUTES || '30', 10),
  MAX_ORDER_ITEMS: parseInt(process.env.VAR_DSH_MAX_ORDER_ITEMS || '50', 10),
  STACKING_MAX: parseInt(process.env.VAR_DSH_STACKING_MAX || '2', 10),
  DELIVERY_ATTEMPTS_MAX: parseInt(process.env.VAR_DSH_DELIVERY_ATTEMPTS_MAX || '3', 10),
  DELIVERY_ATTEMPTS_WINDOW_MIN: parseInt(
    process.env.VAR_DSH_DELIVERY_ATTEMPTS_WINDOW_MIN || '30',
    10,
  ),
  DELIVERY_WAIT_PER_ATTEMPT_MIN: parseInt(
    process.env.VAR_DSH_DELIVERY_WAIT_PER_ATTEMPT_MIN || '5',
    10,
  ),
  CANCEL_FREE_WINDOW_MIN: parseInt(process.env.VAR_DSH_CANCEL_FREE_WINDOW_MIN || '3', 10),

  // Delivery configuration
  MAX_DELIVERY_RADIUS_KM: parseInt(process.env.VAR_DSH_MAX_DELIVERY_RADIUS_KM || '20', 10),
  ESTIMATED_DELIVERY_BUFFER_MINUTES: parseInt(
    process.env.VAR_DSH_ESTIMATED_DELIVERY_BUFFER_MINUTES || '15',
    10,
  ),
  DEFAULT_DELIVERY_MODE: process.env.VAR_DSH_DEFAULT_DELIVERY_MODE || 'platform_fleet',

  // Chat configuration
  CHAT_RETENTION_DAYS: parseInt(process.env.VAR_DSH_CHAT_RETENTION_DAYS || '30', 10),

  // Partner configuration
  PARTNER_ONBOARDING_REVIEW_HOURS: parseInt(
    process.env.VAR_DSH_PARTNER_ONBOARDING_REVIEW_HOURS || '24',
    10,
  ),
  PARTNER_ACCEPT_SLA_MIN: parseInt(process.env.VAR_DLS_PARTNER_ACCEPT_SLA_MIN || '4', 10),

  // Wallet change (COD change via wallet)
  WALLET_CHANGE_ENABLED:
    (process.env.VAR_DSH_WALLET_CHANGE_ENABLED || 'false').toLowerCase() === 'true',
  WALLET_CHANGE_MAX_PER_ORDER_YER: parseInt(
    process.env.VAR_DSH_WALLET_CHANGE_MAX_PER_ORDER_YER || '1000',
    10,
  ),

  // Incentives & Rewards
  REWARDS_MASS_REDEEM_THRESHOLD_YER: parseInt(
    process.env.VAR_DSH_REWARDS_MASS_REDEEM_THRESHOLD_YER || '0',
    10,
  ),
  MIN_NET_TOTAL_YER: parseInt(process.env.VAR_DSH_MIN_NET_TOTAL_YER || '1000', 10),
  MAX_TOTAL_DISCOUNT_PCT: parseInt(process.env.VAR_DSH_MAX_TOTAL_DISCOUNT_PCT || '80', 10),
} as const;

export type DshConfig = typeof DSH_CONFIG;
