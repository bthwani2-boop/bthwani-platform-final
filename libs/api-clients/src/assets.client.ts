/**
 * ASSETS API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// ASSETS Service Operations (extracted from Master_OpenAPI.yaml)
const ASSETS_OPERATIONS = [
  'assets_calculate_depreciation',
  'assets_create_asset',
  'assets_get_asset',
  'assets_list_assets'
];

/**
 * ASSETS API Client
 * 
 * This client provides access to all ASSETS service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { assetsClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await assetsClient.assets_calculate_depreciation();
 * ```
 */
export const assetsClient = createPlaceholderClient<typeof assetsClient>(
  'assets',
  ASSETS_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
