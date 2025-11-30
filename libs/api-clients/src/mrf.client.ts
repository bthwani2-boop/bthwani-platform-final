/**
 * MRF API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 * 
 * Service: MRF (Lost & Found)
 * Finance Impact: none (community matching)
 * Privacy Impact: high (PII in posts/chats)
 * Guard Tags: G-PRIVACY-EXPORT, G-NO-SECRETS, G-TRACE=1.0
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// MRF Service Operations (extracted from Master_OpenAPI.yaml)
const MRF_OPERATIONS = [
  'mrf_admin_claim_approve',
  'mrf_admin_claim_get',
  'mrf_admin_claim_reject',
  'mrf_admin_claims_list',
  'mrf_admin_report_get',
  'mrf_admin_report_status_update',
  'mrf_admin_reports_list',
  'mrf_claim_create',
  'mrf_health',
  'mrf_match_respond',
  'mrf_message_create',
  'mrf_messages_list',
  'mrf_report_create',
  'mrf_report_get',
  'mrf_report_matches_list',
  'mrf_reports_list',
  'mrf_support_claim_get',
  'mrf_support_match_get',
  'mrf_support_report_get',
  'mrf_support_reports_list'
];

/**
 * MRF API Client
 * 
 * This client provides access to all MRF service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { mrfClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await mrfClient.mrf_admin_claim_approve();
 * ```
 */
export const mrfClient = createPlaceholderClient<typeof mrfClient>(
  'mrf',
  MRF_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
