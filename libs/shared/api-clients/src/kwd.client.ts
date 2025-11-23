/**
 * KWD API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 * 
 * Service: KWD (Job Board)
 * Finance Impact: none (no payments, only listings)
 * Privacy Impact: medium (profiles, chat, reports)
 * Guard Tags: G-TRACE=1.0, G-PRIVACY-EXPORT, G-NO-SECRETS, G-BAR-PERF<=150ms
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// KWD Service Operations (extracted from Master_OpenAPI.yaml)
const KWD_OPERATIONS = [
  'kwd_admin_catalog',
  'kwd_admin_catalog_update',
  'kwd_admin_listing_decision',
  'kwd_admin_listings_review',
  'kwd_admin_ranking_config',
  'kwd_admin_ranking_update',
  'kwd_listing_create',
  'kwd_listing_delete',
  'kwd_listing_get',
  'kwd_listing_report',
  'kwd_listing_update',
  'kwd_listings_search',
  'kwd_support_action_apply',
  'kwd_support_listing_detail',
  'kwd_support_reports_inbox'
];

/**
 * KWD API Client
 * 
 * This client provides access to all KWD service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { kwdClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await kwdClient.kwd_admin_catalog();
 * ```
 */
export const kwdClient = createPlaceholderClient<typeof kwdClient>(
  'kwd',
  KWD_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
