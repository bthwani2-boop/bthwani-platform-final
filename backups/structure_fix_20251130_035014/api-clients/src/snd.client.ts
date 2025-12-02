/**
 * SND API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// SND Service Operations (extracted from Master_OpenAPI.yaml)
const SND_OPERATIONS = [
  'snd_admin_config_get',
  'snd_admin_config_update',
  'snd_admin_kpis',
  'snd_captain_message_create',
  'snd_captain_messages_list',
  'snd_captain_request_accept',
  'snd_captain_request_generate_close_code',
  'snd_captain_request_get',
  'snd_captain_request_status_update',
  'snd_captain_requests_list',
  'snd_message_create',
  'snd_messages_list',
  'snd_provider_message_create',
  'snd_provider_messages_list',
  'snd_provider_request_accept',
  'snd_provider_request_complete',
  'snd_provider_request_get',
  'snd_provider_request_status_update',
  'snd_provider_requests_list',
  'snd_request_get_user',
  'snd_request_status_update',
  'snd_requests_create',
  'snd_requests_list_user',
  'snd_support_action_apply',
  'snd_support_case_detail',
  'snd_support_cases_list'
];

/**
 * SND API Client
 * 
 * This client provides access to all SND service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { sndClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await sndClient.snd_admin_config_get();
 * ```
 */
export const sndClient = createPlaceholderClient<typeof sndClient>(
  'snd',
  SND_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
