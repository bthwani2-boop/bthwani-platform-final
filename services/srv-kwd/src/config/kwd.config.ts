/**
 * KWD Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const KWD_CONFIG = {
  // Listing configuration
  LISTING_RETENTION_DAYS: parseInt(process.env.VAR_KWD_LISTING_RETENTION_DAYS || '180', 10),
  MAX_LISTING_ATTACHMENTS: parseInt(process.env.VAR_KWD_MAX_LISTING_ATTACHMENTS || '5', 10),

  // Ranking configuration
  RANKING_WEIGHTS: {
    SPONSORED: parseFloat(process.env.VAR_KWD_RANKING_SPONSORED_WEIGHT || '0.4', 10),
    FRESHNESS: parseFloat(process.env.VAR_KWD_RANKING_FRESHNESS_WEIGHT || '0.3', 10),
    PROXIMITY: parseFloat(process.env.VAR_KWD_RANKING_PROXIMITY_WEIGHT || '0.2', 10),
    TEXT_SCORE: parseFloat(process.env.VAR_KWD_RANKING_TEXT_SCORE_WEIGHT || '0.1', 10),
  },

  // Moderation configuration
  MODERATION_RESPONSE_HOURS: parseInt(process.env.VAR_KWD_MODERATION_RESPONSE_HOURS || '24', 10),

  // Audit configuration
  AUDIT_RETENTION_DAYS: parseInt(process.env.VAR_KWD_AUDIT_RETENTION_DAYS || '365', 10),
} as const;

export type KwdConfig = typeof KWD_CONFIG;

