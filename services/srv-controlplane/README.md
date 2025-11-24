# SRV-CONTROLPLANE: Control Plane Service

## Overview

The Control Plane service provides centralized management of all runtime configurations, policies, and operational variables across the BThwani platform. It serves as the Single Source of Truth (SSoT) for configuration management with strict governance for financial and security decisions.

## Key Features

- **Runtime Variables Management**: Centralized CRUD operations for all runtime configuration variables
- **Feature Flags**: Service-level feature toggling with rollout management
- **Provider Management**: Configuration and health monitoring of external service providers
- **Security Headers**: CSP, HSTS, and other security header management
- **Audit Trail**: Complete audit logging of all configuration changes
- **Governance Guards**: Step-Up authentication, dual approvals, and RBAC for sensitive operations

## Architecture

### Domain Entities

- `RuntimeVariable`: Core configuration variables with scoping and lifecycle management
- `FeatureFlag`: Feature toggles with rollout capabilities
- `ServiceToggle`: Service enable/disable controls
- `ProviderConfig`: External provider configurations
- `SecurityHeader`: Security header configurations per domain
- `AuditLog`: Complete audit trail for all changes

### Core Services

- `RuntimeVarsService`: CRUD operations for runtime variables
- `FeatureFlagsService`: Feature flag management and rollout
- `ProvidersService`: Provider configuration and health monitoring
- `SecurityService`: Security headers and CSP management
- `AuditService`: Audit trail management

## API Endpoints

### Runtime Variables
```
GET    /api/control-plane/runtime-vars
POST   /api/control-plane/runtime-vars
PUT    /api/control-plane/runtime-vars/{id}
DELETE /api/control-plane/runtime-vars/{id}
GET    /api/control-plane/runtime-vars/{id}/history
```

### Feature Flags
```
GET    /api/control-plane/feature-flags
POST   /api/control-plane/feature-flags
PUT    /api/control-plane/feature-flags/{id}/toggle
POST   /api/control-plane/feature-flags/{id}/rollout
```

### Providers
```
GET    /api/control-plane/providers
POST   /api/control-plane/providers
PUT    /api/control-plane/providers/{id}
POST   /api/control-plane/providers/{id}/health-check
```

## Governance & Security

### Approval Workflows
- **Standard Changes**: Single approval required
- **Financial Changes**: Dual approval mandatory
- **Security Changes**: Triple approval + Step-Up authentication

### RBAC Roles
- **Viewer**: Read-only access
- **Editor**: Can propose changes, requires approval
- **Approver**: Can approve/reject changes in their domain
- **Admin**: Full access with emergency override

## Database Schema

The service uses the following key tables:
- `control_plane_runtime_vars`
- `control_plane_feature_flags`
- `control_plane_providers`
- `control_plane_security_headers`
- `control_plane_audit_log`

## Integration

### Runtime Variables Integration
Services integrate with runtime variables through:
1. Configuration loading at startup
2. Real-time updates via WebSocket
3. Caching with Redis TTL
4. Health checks and validation

### Feature Flags Integration
```typescript
const featureEnabled = await featureFlagsService.isEnabled('feature_key', context);
```

## Development

### Prerequisites
- Node.js 18+
- PostgreSQL
- Redis (for caching)

### Setup
```bash
npm install
npm run build
npm run test
```

### Running
```bash
npm run start:dev
```

## Monitoring & Observability

- **Health Checks**: Service availability and dependency status
- **Metrics**: Configuration change rates, approval workflow times
- **Alerts**: Failed approvals, security violations, configuration drift
- **Audit Reports**: Regular compliance and security audits

## Compliance

The Control Plane service implements:
- **Financial Invariants**: Dual-sign for monetary configurations
- **Security Standards**: Step-up auth for sensitive operations
- **Audit Requirements**: Complete change tracking and reporting
- **Governance Guards**: Automated policy enforcement

## Related Documentation

- [DASH-SSOT-IA.md](../../dashboards/specs/DASH-SSOT-IA.md) - Dashboard Information Architecture
- [RUNTIME_VARS_CATALOG.csv](../../runtime/RUNTIME_VARS_CATALOG.csv) - Runtime Variables Catalog
- [PARITY_MASTER_PLAN.md](../../parity/PARITY_MASTER_PLAN.md) - Platform Parity Strategy
