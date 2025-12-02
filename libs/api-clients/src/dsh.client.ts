/**
 * DSH API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 * 
 * Service: DSH (Delivery Service Hub)
 * Finance Impact: HIGH (all operations involve order/payment handling)
 * Privacy Impact: HIGH (PII: customer addresses, location tracking)
 * Key Guards: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-PRIVACY-EXPORT
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// DSH Service Operations (extracted from Master_OpenAPI.yaml)
// See: oas/services/dsh/openapi.yaml for detailed operation descriptions
const DSH_OPERATIONS = [
  'dsh_captain_order_accept',
  'dsh_captain_order_accept_alt',
  'dsh_captain_order_change_wallet',
  'dsh_captain_order_deliver',
  'dsh_captain_order_get',
  'dsh_captain_order_pickup',
  'dsh_captain_orders_list',
  'dsh_captain_profile_get',
  'dsh_categories_featured_list',
  'dsh_categories_list',
  'dsh_category_get',
  'dsh_customer_addresses_list',
  'dsh_customer_preferences_get',
  'dsh_customer_profile_get',
  'dsh_customer_profile_update',
  'dsh_order_get',
  'dsh_orders_create',
  'dsh_orders_list',
  'dsh_partner_order_accept',
  'dsh_partner_order_accept_alt',
  'dsh_partner_order_chat_message_create',
  'dsh_partner_order_chat_messages_list',
  'dsh_partner_order_chat_read_ack',
  'dsh_partner_order_get',
  'dsh_partner_order_handoff',
  'dsh_partner_order_note_create',
  'dsh_partner_order_notes_list',
  'dsh_partner_order_prepare',
  'dsh_partner_order_ready',
  'dsh_partner_order_reject',
  'dsh_partner_orders_list',
  'dsh_partner_profile_get',
  'dsh_shein_request_cancel',
  'dsh_shein_request_confirm',
  'dsh_shein_request_create',
  'dsh_shein_request_get',
  'dsh_shein_request_list',
  'dsh_thwani_captain_request_accept',
  'dsh_thwani_captain_request_accept_path',
  'dsh_thwani_captain_request_close_code_generate',
  'dsh_thwani_captain_request_get',
  'dsh_thwani_captain_request_message_create',
  'dsh_thwani_captain_request_messages_list',
  'dsh_thwani_captain_request_status_update',
  'dsh_thwani_captain_requests_list',
  'dsh_thwani_request_close',
  'dsh_thwani_request_create',
  'dsh_thwani_request_get',
  'dsh_thwani_request_list',
  'dsh_thwani_request_message_create',
  'dsh_thwani_request_messages_list',
  'dsh_thwani_request_status_update'
];

/**
 * DSH API Client
 * 
 * This client provides access to all DSH service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { dshClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await dshClient.dsh_captain_order_accept();
 * ```
 */
export const dshClient = createPlaceholderClient<typeof dshClient>(
  'dsh',
  DSH_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
