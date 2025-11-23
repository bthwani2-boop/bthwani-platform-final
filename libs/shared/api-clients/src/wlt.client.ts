/**
 * WLT API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 * 
 * Service: WLT (Wallet)
 * Finance Impact: high (payment intents, settlements, transfers)
 * Privacy Impact: medium
 * Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-PRIVACY-EXPORT
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// WLT Service Operations (extracted from Master_OpenAPI.yaml)
const WLT_OPERATIONS = [
  'wlt_accounts_balance',
  'wlt_accounts_transactions',
  'wlt_capture_adjust',
  'wlt_cod_captains_limits',
  'wlt_config_get',
  'wlt_config_publish',
  'wlt_config_rollback',
  'wlt_config_update',
  'wlt_exports_statements',
  'wlt_holds_create',
  'wlt_holds_release',
  'wlt_intents_confirm',
  'wlt_intents_create',
  'wlt_intents_get',
  'wlt_partner_exports',
  'wlt_partner_finance_overview',
  'wlt_partner_ledger',
  'wlt_partner_settlements_get',
  'wlt_partner_settlements_list',
  'wlt_providers_charge',
  'wlt_providers_webhook',
  'wlt_refunds_inbound',
  'wlt_settlements_approve',
  'wlt_settlements_create',
  'wlt_settlements_list',
  'wlt_subscriptions_cancel',
  'wlt_subscriptions_checkout',
  'wlt_subscriptions_invoice_get',
  'wlt_subscriptions_invoices_list',
  'wlt_subscriptions_plans',
  'wlt_subscriptions_status',
  'wlt_support_account_snapshot',
  'wlt_transfers_create'
];

/**
 * WLT API Client
 * 
 * This client provides access to all WLT service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { wltClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await wltClient.wlt_accounts_balance();
 * ```
 */
export const wltClient = createPlaceholderClient<typeof wltClient>(
  'wlt',
  WLT_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
