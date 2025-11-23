/**
 * ARB API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 * 
 * Service: ARB (Escrow/Booking)
 * Finance Impact: medium (bookings, escrow holds, refunds)
 * Privacy Impact: medium (secure posts, masked PII)
 * Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-PRIVACY-EXPORT
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// ARB Service Operations (extracted from Master_OpenAPI.yaml)
const ARB_OPERATIONS = [
  'arb_admin_config_get',
  'arb_admin_config_update',
  'arb_admin_kpis_get',
  'arb_amendments_accept',
  'arb_amendments_create',
  'arb_amendments_list',
  'arb_amendments_reject',
  'arb_bookings_confirm',
  'arb_bookings_create',
  'arb_bookings_get',
  'arb_bookings_list',
  'arb_bookings_reject',
  'arb_bookings_update_status',
  'arb_bookings_update_status_via_path',
  'arb_chat_audit_get',
  'arb_chat_escalate',
  'arb_chat_messages_create',
  'arb_chat_messages_list',
  'arb_offers_create',
  'arb_offers_get',
  'arb_offers_search',
  'arb_offers_update',
  'arb_partner_bookings_confirm',
  'arb_partner_bookings_get',
  'arb_partner_bookings_list',
  'arb_partner_bookings_reject',
  'arb_support_bookings_get',
  'arb_support_disputes_list',
  'arb_support_resolutions_apply'
];

/**
 * ARB API Client
 * 
 * This client provides access to all ARB service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { arbClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await arbClient.arb_admin_config_get();
 * ```
 */
export const arbClient = createPlaceholderClient<typeof arbClient>(
  'arb',
  ARB_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
