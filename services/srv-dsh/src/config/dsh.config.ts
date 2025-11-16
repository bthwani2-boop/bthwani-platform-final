/**
 * DSH Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const DSH_CONFIG = {
  // Order configuration
  ORDER_TIMEOUT_MINUTES: parseInt(process.env.VAR_DSH_ORDER_TIMEOUT_MINUTES || '30', 10),
  MAX_ORDER_ITEMS: parseInt(process.env.VAR_DSH_MAX_ORDER_ITEMS || '50', 10),

  // Delivery configuration
  MAX_DELIVERY_RADIUS_KM: parseInt(process.env.VAR_DSH_MAX_DELIVERY_RADIUS_KM || '20', 10),
  ESTIMATED_DELIVERY_BUFFER_MINUTES: parseInt(process.env.VAR_DSH_ESTIMATED_DELIVERY_BUFFER_MINUTES || '15', 10),

  // Chat configuration
  CHAT_RETENTION_DAYS: parseInt(process.env.VAR_DSH_CHAT_RETENTION_DAYS || '30', 10),

  // Partner configuration
  PARTNER_ONBOARDING_REVIEW_HOURS: parseInt(process.env.VAR_DSH_PARTNER_ONBOARDING_REVIEW_HOURS || '24', 10),
} as const;

export type DshConfig = typeof DSH_CONFIG;

