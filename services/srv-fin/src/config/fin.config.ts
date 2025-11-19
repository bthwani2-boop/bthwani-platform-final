/**
 * FIN Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const FIN_CONFIG = {
  // Currency configuration
  DEFAULT_CURRENCY: process.env.VAR_FIN_DEFAULT_CURRENCY || 'YER',
  SUPPORTED_CURRENCIES: (process.env.VAR_FIN_SUPPORTED_CURRENCIES || 'YER').split(','),

  // Journal entry configuration
  JOURNAL_ENTRY_NUMBER_PREFIX: process.env.VAR_FIN_JOURNAL_ENTRY_PREFIX || 'JE',
  JOURNAL_ENTRY_AUTO_APPROVE:
    (process.env.VAR_FIN_JOURNAL_AUTO_APPROVE || 'false').toLowerCase() === 'true',
  JOURNAL_ENTRY_REQUIRE_APPROVAL:
    (process.env.VAR_FIN_JOURNAL_REQUIRE_APPROVAL || 'true').toLowerCase() === 'true',

  // Bank transfer configuration
  BANK_TRANSFER_REQUIRE_DUAL_SIGN:
    (process.env.VAR_FIN_BANK_TRANSFER_DUAL_SIGN || 'true').toLowerCase() === 'true',
  BANK_TRANSFER_MIN_AMOUNT: parseInt(process.env.VAR_FIN_BANK_TRANSFER_MIN_AMOUNT || '1000', 10),
  BANK_TRANSFER_MAX_AMOUNT: parseInt(
    process.env.VAR_FIN_BANK_TRANSFER_MAX_AMOUNT || '100000000',
    10,
  ),

  // Reconciliation configuration
  RECONCILIATION_TOLERANCE: parseFloat(process.env.VAR_FIN_RECONCILIATION_TOLERANCE || '0.01'),
  RECONCILIATION_DAYS_BACK: parseInt(process.env.VAR_FIN_RECONCILIATION_DAYS_BACK || '90', 10),

  // Settlement configuration
  SETTLEMENT_EXCEPTION_MIN_YER: parseInt(
    process.env.VAR_VENDOR_SETTLEMENT_EXCEPTION_MIN_YER || '1000',
    10,
  ),
  RIDER_COD_CAP: parseInt(process.env.VAR_RIDER_COD_CAP || '50000', 10),
  COD_FLOAT_MIN: parseInt(process.env.VAR_COD_FLOAT_MIN || '10000', 10),
  COD_COVERAGE_RATIO: parseFloat(process.env.VAR_COD_COVERAGE_RATIO || '1.2'),

  // Ledger account configuration
  COA_MAX_DEPTH: parseInt(process.env.VAR_FIN_COA_MAX_DEPTH || '10', 10),
  COA_CODE_LENGTH: parseInt(process.env.VAR_FIN_COA_CODE_LENGTH || '4', 10),
} as const;

export type FinConfig = typeof FIN_CONFIG;
