# Shared Libraries - BThwani Platform

This directory contains shared libraries used across all apps, dashboards, and services in the BThwani Platform.

## Libraries

### `api-types`

TypeScript types generated from `Master_OpenAPI.yaml`.

**Usage:**
```typescript
import type { paths, components } from '@bthwani/api-types';
```

**Generation:**
```bash
pnpm openapi:types
```

### `api-clients`

Auto-generated API clients from `Master_OpenAPI.yaml` using orval.

**Usage:**
```typescript
import { dshClient, wltClient } from '@bthwani/api-clients';

// Use generated clients
const orders = await dshClient.getOrders();
const wallet = await wltClient.getAccount({ accountId: '123' });
```

**Generation:**
```bash
pnpm openapi:clients
```

### `http-core`

Unified HTTP client with interceptors for authentication, idempotency, tracing, and error handling.

**Usage:**
```typescript
import { httpClient, setTokenProvider } from '@bthwani/http-core';

// Set token provider (platform-specific)
setTokenProvider({
  getToken: () => authStore.getToken(),
  getTraceId: () => traceStore.getTraceId(),
});

// Use the client
const response = await httpClient.get('/api/dsh/orders');
```

## Workflow

1. **Update OpenAPI Contract**: Edit `oas/master/Master_OpenAPI.yaml` or service-specific files
2. **Build Master OpenAPI**: `pnpm build:openapi` (merges service specs)
3. **Generate Types**: `pnpm openapi:types`
4. **Generate Clients**: `pnpm openapi:clients`
5. **Use in Apps**: Import from `@bthwani/api-clients`

## Rules

- **Never import axios or use fetch directly** in `apps/*`, `dashboards/*`, or `web/*`
- **Always use generated clients** from `@bthwani/api-clients`
- **Update OpenAPI first**, then regenerate types/clients, then implement

