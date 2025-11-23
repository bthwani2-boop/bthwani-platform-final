/**
 * ESF API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 * 
 * Service: ESF (Emergency Blood Donations)
 * Finance Impact: none (matching/notifications only)
 * Privacy Impact: high (PII + medical data in requests & chat)
 * Guard Tags: G-PRIVACY-EXPORT, G-NO-SECRETS, G-TRACE=1.0, G-IDEMPOTENCY
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// ESF Service Operations (extracted from Master_OpenAPI.yaml)
const ESF_OPERATIONS = [
  'esf_admin_alerts_get',
  'esf_admin_config_get',
  'esf_admin_config_update',
  'esf_admin_metrics_get',
  'esf_admin_requests_search',
  'esf_donor_availability_update',
  'esf_donor_matches_inbox',
  'esf_health',
  'esf_match_accept',
  'esf_match_decline',
  'esf_me_profile_get',
  'esf_request_create',
  'esf_request_get',
  'esf_request_message_create',
  'esf_request_messages_list',
  'esf_requests_list',
  'esf_support_action_apply',
  'esf_support_messages_list',
  'esf_support_request_detail'
];

/**
 * ESF API Client
 * 
 * This client provides access to all ESF service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { esfClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await esfClient.esf_admin_alerts_get();
 * ```
 */
export const esfClient = createPlaceholderClient<typeof esfClient>(
  'esf',
  ESF_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
