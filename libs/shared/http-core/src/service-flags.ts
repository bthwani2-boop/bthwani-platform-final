/**
 * Service Flags System
 * 
 * This system allows enabling/disabling services and endpoints
 * from the admin control panel.
 * 
 * Features:
 * - Service-level flags (enable/disable entire service)
 * - Endpoint-level flags (enable/disable specific endpoints)
 * - Runtime configuration (no rebuild required)
 * - Admin dashboard integration
 */

export interface ServiceFlag {
  service: string;
  enabled: boolean;
  endpoints?: Record<string, boolean>; // operationId -> enabled
  metadata?: {
    description?: string;
    lastModified?: string;
    modifiedBy?: string;
  };
}

export interface ServiceFlagsConfig {
  flags: Record<string, ServiceFlag>;
  version: string;
  lastUpdated: string;
}

/**
 * Default service flags configuration
 * This can be overridden by admin dashboard settings
 */
const defaultFlags: ServiceFlagsConfig = {
  flags: {
    dsh: {
      service: 'dsh',
      enabled: true,
      metadata: {
        description: 'Delivery & Shopping Service',
      },
    },
    wlt: {
      service: 'wlt',
      enabled: true,
      metadata: {
        description: 'Wallet & Ledger Service',
      },
    },
    arb: {
      service: 'arb',
      enabled: true,
      metadata: {
        description: 'Escrow & Bookings Service',
      },
    },
    esf: {
      service: 'esf',
      enabled: true,
      metadata: {
        description: 'E-Safety Service',
      },
    },
    mrf: {
      service: 'mrf',
      enabled: true,
      metadata: {
        description: 'Marketplace Refunds Service',
      },
    },
    knz: {
      service: 'knz',
      enabled: true,
      metadata: {
        description: 'Kawader Service',
      },
    },
    amn: {
      service: 'amn',
      enabled: true,
      metadata: {
        description: 'Amenities Service',
      },
    },
    kwd: {
      service: 'kwd',
      enabled: true,
      metadata: {
        description: 'Knowledge & Documents Service',
      },
    },
    snd: {
      service: 'snd',
      enabled: true,
      metadata: {
        description: 'Send & Delivery Service',
      },
    },
    partner: {
      service: 'partner',
      enabled: true,
      metadata: {
        description: 'Partner API Service',
      },
    },
    assets: {
      service: 'assets',
      enabled: true,
      metadata: {
        description: 'Assets Management Service',
      },
    },
    fin: {
      service: 'fin',
      enabled: true,
      metadata: {
        description: 'Finance Service',
      },
    },
    hr: {
      service: 'hr',
      enabled: true,
      metadata: {
        description: 'Human Resources Service',
      },
    },
  },
  version: '1.0.0',
  lastUpdated: new Date().toISOString(),
};

/**
 * Global service flags storage
 * This will be loaded from admin dashboard API or local storage
 * 
 * NOTE: This is in-memory cache. For runtime updates without rebuild:
 * - Flags are loaded from database via ServiceFlagsService
 * - Each API call reloads flags to get latest state
 * - Changes take effect immediately without restart
 */
let serviceFlags: ServiceFlagsConfig = defaultFlags;

/**
 * Flag provider interface - to be implemented by admin dashboard
 */
export interface ServiceFlagsProvider {
  getFlags(): Promise<ServiceFlagsConfig> | ServiceFlagsConfig;
  updateFlag(service: string, flag: Partial<ServiceFlag>): Promise<void> | void;
}

let flagsProvider: ServiceFlagsProvider | null = null;

/**
 * Set the flags provider (from admin dashboard)
 */
export function setServiceFlagsProvider(provider: ServiceFlagsProvider): void {
  flagsProvider = provider;
}

/**
 * Load service flags from provider or use defaults
 * 
 * This function is called:
 * - On module initialization (via ServiceFlagsController constructor)
 * - Before each API call to get latest flags (runtime updates)
 * - After flag updates to refresh cache
 * 
 * RUNTIME CONFIGURATION: Changes take effect immediately without rebuild/restart
 */
export async function loadServiceFlags(): Promise<void> {
  if (flagsProvider) {
    try {
      const flags = await Promise.resolve(flagsProvider.getFlags());
      serviceFlags = flags;
      // Update localStorage in browser environment for client-side caching
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('bthwani_service_flags', JSON.stringify(flags));
        } catch (error) {
          // Ignore localStorage errors (may be disabled)
        }
      }
    } catch (error) {
      console.warn('[ServiceFlags] Failed to load flags from provider, using defaults', error);
      serviceFlags = defaultFlags;
    }
  }
}

/**
 * Check if a service is enabled
 * 
 * RUNTIME CONFIGURATION: This reads from in-memory cache which is refreshed
 * via loadServiceFlags() before each API call. Changes take effect immediately.
 */
export function isServiceEnabled(service: string): boolean {
  const flag = serviceFlags.flags[service];
  if (!flag) {
    // Unknown service - default to enabled
    return true;
  }
  return flag.enabled;
}

/**
 * Check if a specific endpoint (operation) is enabled
 * 
 * RUNTIME CONFIGURATION: This reads from in-memory cache which is refreshed
 * via loadServiceFlags() before each API call. Changes take effect immediately.
 */
export function isEndpointEnabled(service: string, operationId: string): boolean {
  const flag = serviceFlags.flags[service];
  if (!flag) {
    // Unknown service - default to enabled
    return true;
  }
  
  // If service is disabled, all endpoints are disabled
  if (!flag.enabled) {
    return false;
  }
  
  // Check endpoint-specific flag
  if (flag.endpoints && flag.endpoints[operationId] !== undefined) {
    return flag.endpoints[operationId];
  }
  
  // Default to enabled if no endpoint-specific flag
  return true;
}

/**
 * Update a service flag (called from admin dashboard)
 */
export async function updateServiceFlag(
  service: string,
  updates: Partial<ServiceFlag>
): Promise<void> {
  if (!serviceFlags.flags[service]) {
    serviceFlags.flags[service] = {
      service,
      enabled: true,
    };
  }
  
  const flag = serviceFlags.flags[service];
  Object.assign(flag, updates);
  
  if (updates.enabled !== undefined) {
    flag.enabled = updates.enabled;
  }
  
  if (updates.endpoints) {
    flag.endpoints = { ...flag.endpoints, ...updates.endpoints };
  }
  
  flag.metadata = {
    ...flag.metadata,
    ...updates.metadata,
    lastModified: new Date().toISOString(),
  };
  
  serviceFlags.lastUpdated = new Date().toISOString();
  
  // Persist to provider if available
  if (flagsProvider) {
    try {
      await Promise.resolve(flagsProvider.updateFlag(service, flag));
    } catch (error) {
      console.error('[ServiceFlags] Failed to persist flag update', error);
    }
  }
}

/**
 * Get all service flags (for admin dashboard)
 */
export function getAllServiceFlags(): ServiceFlagsConfig {
  return { ...serviceFlags };
}

/**
 * Get a specific service flag
 */
export function getServiceFlag(service: string): ServiceFlag | undefined {
  return serviceFlags.flags[service] ? { ...serviceFlags.flags[service] } : undefined;
}

/**
 * Reset all flags to defaults
 */
export function resetServiceFlags(): void {
  serviceFlags = { ...defaultFlags };
}

/**
 * Initialize service flags on module load
 */
if (typeof window !== 'undefined') {
  // Browser environment - try to load from localStorage
  try {
    const stored = localStorage.getItem('bthwani_service_flags');
    if (stored) {
      serviceFlags = JSON.parse(stored);
    }
  } catch (error) {
    console.warn('[ServiceFlags] Failed to load from localStorage', error);
  }
}

