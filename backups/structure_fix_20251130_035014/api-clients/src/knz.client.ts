/**
 * KNZ API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 * 
 * Service: KNZ (Marketplace)
 * Finance Impact: medium (listings/orders connect to fees and escrow)
 * Privacy Impact: high (user profiles, chat, disputes)
 * Guard Tags: G-TRACE=1.0, G-PRIVACY-EXPORT, G-NO-SECRETS, G-LEDGER-INVARIANTS
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// KNZ Service Operations (extracted from Master_OpenAPI.yaml)
const KNZ_OPERATIONS = [
  'knz_admin_create_category',
  'knz_admin_create_fee_profile',
  'knz_admin_disable_category',
  'knz_admin_enable_category',
  'knz_admin_find_fee_profiles_by_scope',
  'knz_admin_get_abuse_report',
  'knz_admin_get_category',
  'knz_admin_get_fee_profile',
  'knz_admin_list_abuse_reports',
  'knz_admin_list_categories',
  'knz_admin_list_fee_profiles',
  'knz_admin_moderate_listing',
  'knz_admin_resolve_abuse_report',
  'knz_admin_update_category',
  'knz_admin_update_fee_profile',
  'knz_cancel_order',
  'knz_create_abuse_report',
  'knz_create_order',
  'knz_dispatch_dls',
  'knz_export_data',
  'knz_fund_escrow',
  'knz_get_categories',
  'knz_get_favorites',
  'knz_get_home_feed',
  'knz_get_listing',
  'knz_get_order',
  'knz_list_chat_messages',
  'knz_list_orders',
  'knz_mark_messages_read',
  'knz_reporting_get_abuse_report',
  'knz_reporting_get_listing',
  'knz_reporting_get_metrics',
  'knz_reporting_get_order',
  'knz_reporting_list_abuse_reports',
  'knz_reporting_list_listings',
  'knz_reporting_list_orders',
  'knz_search_listings',
  'knz_send_chat_message',
  'knz_ssot_approve_decision',
  'knz_ssot_get_decisions',
  'knz_ssot_get_guard_statuses',
  'knz_ssot_get_parity',
  'knz_toggle_favorite'
];

/**
 * KNZ API Client
 * 
 * This client provides access to all KNZ service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { knzClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await knzClient.knz_admin_create_category();
 * ```
 */
export const knzClient = createPlaceholderClient<typeof knzClient>(
  'knz',
  KNZ_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
