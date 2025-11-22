/**
 * Placeholder Client Generator
 * 
 * This module generates placeholder clients that respect service flags.
 * When a service or endpoint is disabled from admin dashboard,
 * the placeholder will throw appropriate errors.
 * 
 * These placeholders will be replaced by orval-generated clients
 * once generation is working, but will maintain flag checking.
 */

import { isServiceEnabled, isEndpointEnabled } from '@bthwani/http-core/service-flags';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';

/**
 * Error thrown when a service is disabled
 */
export class ServiceDisabledError extends Error {
  constructor(service: string) {
    super(`Service "${service}" is currently disabled. Please contact support or enable it from the admin dashboard.`);
    this.name = 'ServiceDisabledError';
    Object.setPrototypeOf(this, ServiceDisabledError.prototype);
  }
}

/**
 * Error thrown when an endpoint is disabled
 */
export class EndpointDisabledError extends Error {
  constructor(service: string, operationId: string) {
    super(`Endpoint "${operationId}" in service "${service}" is currently disabled. Please contact support or enable it from the admin dashboard.`);
    this.name = 'EndpointDisabledError';
    Object.setPrototypeOf(this, EndpointDisabledError.prototype);
  }
}

/**
 * Create a placeholder client for a service
 * 
 * This generates a client object with all operations as placeholder functions
 * that check service flags before execution.
 */
export function createPlaceholderClient<T extends Record<string, any>>(
  serviceName: string,
  operations: string[]
): T {
  const client = {} as T;
  
  for (const operationId of operations) {
    // Create a placeholder function for each operation
    // Using type assertion to allow dynamic property assignment
    (client as Record<string, (...args: any[]) => Promise<AxiosResponse<any>>>)[operationId] = async (
      ...args: any[]
    ): Promise<AxiosResponse<any>> => {
      // RUNTIME CONFIGURATION: Flags are checked at runtime
      // Changes from admin dashboard take effect immediately without rebuild
      // Flags are loaded from database before each check (via loadServiceFlags in API calls)
      
      // Check if service is enabled
      if (!isServiceEnabled(serviceName)) {
        throw new ServiceDisabledError(serviceName);
      }
      
      // Check if endpoint is enabled
      if (!isEndpointEnabled(serviceName, operationId)) {
        throw new EndpointDisabledError(serviceName, operationId);
      }
      
      // If enabled, throw error indicating placeholder (should be replaced by real client)
      throw new Error(
        `Placeholder client: Operation "${operationId}" is not yet implemented. ` +
        `This is a placeholder that will be replaced by the generated client. ` +
        `Service: ${serviceName}`
      );
    };
  }
  
  return client;
}

/**
 * Create a typed placeholder client with proper TypeScript types
 */
export function createTypedPlaceholderClient<T>(
  serviceName: string,
  operations: string[]
): T {
  return createPlaceholderClient<T>(serviceName, operations);
}

