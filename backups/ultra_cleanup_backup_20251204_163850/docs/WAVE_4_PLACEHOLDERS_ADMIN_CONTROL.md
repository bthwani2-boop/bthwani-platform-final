# Wave-4: Placeholders with Admin Dashboard Control

**Date:** 2025-01-27  
**Status:** ✅ **IMPLEMENTED**

---

## Overview

This document describes the placeholder client system with admin dashboard control for enabling/disabling services and endpoints.

---

## Architecture

### 1. Service Flags System

**Location:** `libs/shared/http-core/src/service-flags.ts`

**Features:**
- Service-level flags (enable/disable entire service)
- Endpoint-level flags (enable/disable specific endpoints)
- Runtime configuration (no rebuild required)
- Admin dashboard integration

**Key Functions:**
- `isServiceEnabled(service: string): boolean`
- `isEndpointEnabled(service: string, operationId: string): boolean`
- `updateServiceFlag(service: string, updates: Partial<ServiceFlag>): Promise<void>`
- `getAllServiceFlags(): ServiceFlagsConfig`
- `setServiceFlagsProvider(provider: ServiceFlagsProvider): void`

### 2. Placeholder Client Generator

**Location:** `libs/shared/api-clients/src/placeholder-client.ts`

**Features:**
- Generates placeholder clients that respect service flags
- Throws appropriate errors when service/endpoint is disabled
- Type-safe placeholder functions
- Will be replaced by orval-generated clients

**Error Types:**
- `ServiceDisabledError` - When entire service is disabled
- `EndpointDisabledError` - When specific endpoint is disabled

### 3. Placeholder Clients

**Location:** `libs/shared/api-clients/src/{service}.client.ts`

**Features:**
- All operations as placeholder functions
- Service flags checking before execution
- Proper TypeScript types
- Will be replaced by orval generation

---

## Usage

### In Application Code

```typescript
import { dshClient } from '@bthwani/api-clients';
import { ServiceDisabledError, EndpointDisabledError } from '@bthwani/api-clients';

try {
  const orders = await dshClient.dsh_orders_list();
} catch (error) {
  if (error instanceof ServiceDisabledError) {
    // Service is disabled - show message to user
    console.error('DSH service is currently unavailable');
  } else if (error instanceof EndpointDisabledError) {
    // Endpoint is disabled - show message to user
    console.error('This feature is currently unavailable');
  } else {
    // Other error
    console.error('Request failed:', error);
  }
}
```

### Setting Up Service Flags Provider

```typescript
import { setServiceFlagsProvider, loadServiceFlags } from '@bthwani/http-core';

// Implement provider (from admin dashboard API)
const flagsProvider = {
  async getFlags() {
    const response = await fetch('/api/admin/service-flags');
    return response.json();
  },
  async updateFlag(service: string, flag: Partial<ServiceFlag>) {
    await fetch(`/api/admin/service-flags/${service}`, {
      method: 'PATCH',
      body: JSON.stringify(flag),
    });
  },
};

// Set provider
setServiceFlagsProvider(flagsProvider);

// Load flags on app startup
await loadServiceFlags();
```

---

## Admin Dashboard Integration

### API Endpoints (To Be Implemented)

#### 1. Get All Service Flags

```http
GET /api/admin/service-flags
```

**Response:**
```json
{
  "flags": {
    "dsh": {
      "service": "dsh",
      "enabled": true,
      "endpoints": {
        "dsh_orders_create": true,
        "dsh_orders_list": true,
        "dsh_orders_cancel": false
      },
      "metadata": {
        "description": "Delivery & Shopping Service",
        "lastModified": "2025-01-27T10:00:00Z",
        "modifiedBy": "admin@bthwani.com"
      }
    }
  },
  "version": "1.0.0",
  "lastUpdated": "2025-01-27T10:00:00Z"
}
```

#### 2. Get Specific Service Flag

```http
GET /api/admin/service-flags/{service}
```

**Response:**
```json
{
  "service": "dsh",
  "enabled": true,
  "endpoints": {
    "dsh_orders_create": true,
    "dsh_orders_list": true
  },
  "metadata": {
    "description": "Delivery & Shopping Service",
    "lastModified": "2025-01-27T10:00:00Z",
    "modifiedBy": "admin@bthwani.com"
  }
}
```

#### 3. Update Service Flag

```http
PATCH /api/admin/service-flags/{service}
```

**Request Body:**
```json
{
  "enabled": false,
  "endpoints": {
    "dsh_orders_cancel": false
  },
  "metadata": {
    "modifiedBy": "admin@bthwani.com"
  }
}
```

**Response:**
```json
{
  "service": "dsh",
  "enabled": false,
  "endpoints": {
    "dsh_orders_create": true,
    "dsh_orders_list": true,
    "dsh_orders_cancel": false
  },
  "metadata": {
    "description": "Delivery & Shopping Service",
    "lastModified": "2025-01-27T10:30:00Z",
    "modifiedBy": "admin@bthwani.com"
  }
}
```

#### 4. Reset All Flags to Defaults

```http
POST /api/admin/service-flags/reset
```

**Response:**
```json
{
  "message": "All service flags reset to defaults",
  "version": "1.0.0",
  "lastUpdated": "2025-01-27T10:30:00Z"
}
```

---

## Admin Dashboard UI Components

### Service Flags Management Page

**Location:** `web/dashboards/src/app/admin/service-flags/page.tsx` (to be created)

**Features:**
- List all services with enable/disable toggle
- Expandable service details showing all endpoints
- Endpoint-level enable/disable toggles
- Last modified timestamp and user
- Reset to defaults button
- Search/filter services

**UI Mockup:**
```
┌─────────────────────────────────────────────────────────┐
│ Service Flags Management                                │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 🔍 Search: [________________]                          │
│                                                         │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ DSH Service                    [●] Enabled          │ │
│ │ Delivery & Shopping Service                        │ │
│ │ Last modified: 2025-01-27 10:00 by admin@...      │ │
│ │                                                      │ │
│ │ Endpoints:                                          │ │
│ │   ✓ dsh_orders_create                              │ │
│ │   ✓ dsh_orders_list                                │ │
│ │   ✗ dsh_orders_cancel                              │ │
│ │   ✓ dsh_orders_ready                               │ │
│ │   ... (expand to see all)                          │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                         │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ WLT Service                    [●] Enabled          │ │
│ │ Wallet & Ledger Service                            │ │
│ │ ...                                                 │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                         │
│ [Reset All to Defaults]                                │
└─────────────────────────────────────────────────────────┘
```

---

## Implementation Steps

### 1. ✅ Service Flags System
- ✅ Created `libs/shared/http-core/src/service-flags.ts`
- ✅ Service-level and endpoint-level flags
- ✅ Provider interface for admin dashboard integration

### 2. ✅ Placeholder Client Generator
- ✅ Created `libs/shared/api-clients/src/placeholder-client.ts`
- ✅ Error types for disabled services/endpoints
- ✅ Type-safe placeholder functions

### 3. ✅ Placeholder Clients Generation
- ✅ Created `scripts/generate-placeholder-clients.ts`
- ✅ Extracts operations from Master_OpenAPI.yaml
- ✅ Generates placeholder clients for all services

### 4. ⏳ Admin Dashboard API (To Be Implemented)
- ⏳ Create API endpoints in admin service
- ⏳ Database/storage for service flags
- ⏳ RBAC for flag management

### 5. ⏳ Admin Dashboard UI (To Be Implemented)
- ⏳ Service flags management page
- ⏳ Toggle switches for services/endpoints
- ⏳ Real-time updates

---

## Benefits

1. **Runtime Control**: Enable/disable services without code changes
2. **Gradual Rollout**: Enable features gradually
3. **Emergency Shutdown**: Quickly disable problematic services
4. **A/B Testing**: Enable features for specific users
5. **Maintenance Mode**: Disable services during maintenance
6. **Feature Flags**: Control feature availability

---

## Migration Path

### Phase 1: Placeholders (Current)
- ✅ Placeholder clients with service flags
- ✅ Admin dashboard can control flags
- ⏳ Clients throw errors (not yet implemented)

### Phase 2: Real Clients (After orval works)
- ⏳ Replace placeholders with orval-generated clients
- ⏳ Keep service flags checking
- ⏳ Real API calls when enabled

### Phase 3: Full Integration
- ⏳ Admin dashboard UI
- ⏳ Real-time flag updates
- ⏳ Audit logging

---

## Error Handling

### Service Disabled

```typescript
try {
  await dshClient.dsh_orders_list();
} catch (error) {
  if (error instanceof ServiceDisabledError) {
    // Show: "DSH service is currently unavailable. Please try again later."
    showUserMessage(error.message);
  }
}
```

### Endpoint Disabled

```typescript
try {
  await dshClient.dsh_orders_cancel({ orderId: '123' });
} catch (error) {
  if (error instanceof EndpointDisabledError) {
    // Show: "This feature is currently unavailable."
    showUserMessage(error.message);
  }
}
```

---

## Storage Options

### Option 1: Database (Recommended)
- Store flags in database
- Real-time updates
- Audit trail
- Multi-instance support

### Option 2: Redis
- Fast updates
- Distributed cache
- TTL support

### Option 3: File System
- Simple implementation
- Good for single instance
- Easy backup

### Option 4: Environment Variables
- Simple for initial setup
- Requires restart
- Not recommended for production

---

## Security Considerations

1. **RBAC**: Only admins can modify flags
2. **Audit Logging**: Log all flag changes
3. **Validation**: Validate flag updates
4. **Rate Limiting**: Prevent abuse
5. **Backup**: Regular backups of flag configuration

---

## Testing

### Unit Tests

```typescript
describe('Service Flags', () => {
  it('should disable service', () => {
    updateServiceFlag('dsh', { enabled: false });
    expect(isServiceEnabled('dsh')).toBe(false);
  });
  
  it('should disable endpoint', () => {
    updateServiceFlag('dsh', {
      endpoints: { 'dsh_orders_cancel': false }
    });
    expect(isEndpointEnabled('dsh', 'dsh_orders_cancel')).toBe(false);
  });
});
```

### Integration Tests

```typescript
describe('Placeholder Client', () => {
  it('should throw ServiceDisabledError when service disabled', async () => {
    updateServiceFlag('dsh', { enabled: false });
    await expect(dshClient.dsh_orders_list()).rejects.toThrow(ServiceDisabledError);
  });
});
```

---

## Next Steps

1. ✅ Implement service flags system
2. ✅ Generate placeholder clients
3. ⏳ Create admin dashboard API endpoints
4. ⏳ Create admin dashboard UI
5. ⏳ Add audit logging
6. ⏳ Add tests
7. ⏳ Document for developers

---

**Last Updated:** 2025-01-27  
**Status:** ✅ Core Implementation Complete

