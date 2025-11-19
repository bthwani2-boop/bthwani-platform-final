/**
 * ARB Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const ARB_CONFIG = {
  // Escrow configuration
  ESCROW_HOLD_DURATION_DAYS: parseInt(process.env.VAR_ARB_ESCROW_HOLD_DURATION_DAYS || '7', 10),
  ESCROW_RELEASE_TIMEOUT_HOURS: parseInt(
    process.env.VAR_ARB_ESCROW_RELEASE_TIMEOUT_HOURS || '24',
    10,
  ),

  // Booking configuration
  BOOKING_EXPIRY_HOURS: parseInt(process.env.VAR_ARB_BOOKING_EXPIRY_HOURS || '24', 10),
  MAX_AMENDMENTS: parseInt(process.env.VAR_ARB_MAX_AMENDMENTS || '3', 10),

  // Chat configuration
  CHAT_ENCRYPTION_KEY: process.env.VAR_ARB_CHAT_ENCRYPTION_KEY || '',
  CHAT_RETENTION_DAYS: parseInt(process.env.VAR_ARB_CHAT_RETENTION_DAYS || '90', 10),

  // Dispute configuration
  DISPUTE_RESPONSE_TIMEOUT_HOURS: parseInt(
    process.env.VAR_ARB_DISPUTE_RESPONSE_TIMEOUT_HOURS || '48',
    10,
  ),
} as const;

export type ArbConfig = typeof ARB_CONFIG;
