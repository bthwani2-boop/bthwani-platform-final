# Dash-SSOT: Control Plane & Runtime Variables Dashboard

## Overview

Dash-SSOT (Single Source of Truth) is the centralized dashboard for managing all runtime configurations, policies, and operational variables across the BThwani platform. It provides a unified interface for configuration management with strict governance controls.

## Features

### Runtime Variables Management
- **Centralized CRUD**: Create, read, update, and deprecate runtime variables
- **Scope Management**: Support for Global, Region, City, and Zone-level scoping
- **Search & Filter**: Advanced filtering by service, scope, status, and owner role
- **Audit Trail**: Complete change history with approval workflows
- **Governance**: Step-up authentication and dual approvals for sensitive changes

### Feature Flags Management
- **Toggle Control**: Enable/disable features with immediate effect
- **Rollout Management**: Gradual rollout with percentage-based controls
- **Targeted Rollouts**: User-specific and environment-specific targeting
- **Real-time Updates**: Instant synchronization across services

### Security & Governance
- **RBAC**: Role-based access control (Viewer, Editor, Approver, Admin)
- **Step-up Authentication**: Additional authentication for sensitive operations
- **Dual Approval**: Mandatory dual approvals for financial/security changes
- **Audit Logging**: Comprehensive audit trail for compliance

## Architecture

### Tech Stack
- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with custom design system
- **State Management**: React hooks and Context API
- **API Integration**: RESTful APIs with React Query for caching
- **Authentication**: JWT-based with role management

### Key Components

#### Layout System
- **Sidebar Navigation**: Main sections (Runtime Vars, Feature Flags, etc.)
- **Top Header**: User context and global actions
- **Responsive Design**: Mobile-first approach with RTL support

#### Data Management
- **Real-time Sync**: WebSocket integration for live updates
- **Caching Strategy**: Intelligent caching with invalidation
- **Error Handling**: Comprehensive error boundaries and fallbacks

## API Integration

### Runtime Variables API
```typescript
// Fetch variables with filters
GET /api/control-plane/runtime-vars?serviceRef=DSH&scope=GLOBAL

// Create new variable
POST /api/control-plane/runtime-vars

// Update variable (with approval workflow)
PUT /api/control-plane/runtime-vars/{id}

// Resolve variable with context
GET /api/control-plane/runtime-vars/key/VAR_DSH_FEE_PCT/resolve?zone=sanaa
```

### Feature Flags API
```typescript
// Fetch flags with filters
GET /api/control-plane/feature-flags?serviceRef=DSH&enabled=true

// Toggle feature flag
PATCH /api/control-plane/feature-flags/{id}/toggle

// Update rollout percentage
PATCH /api/control-plane/feature-flags/{id}/rollout
```

## Development

### Prerequisites
- Node.js 18+
- npm or yarn
- Access to Control Plane APIs

### Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Environment Variables
```bash
# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000

# Authentication
NEXT_PUBLIC_AUTH_ENABLED=true
NEXT_PUBLIC_STEPUP_ENABLED=true

# Feature Flags
NEXT_PUBLIC_ENABLE_AUDIT_TRAIL=true
NEXT_PUBLIC_ENABLE_REAL_TIME_UPDATES=true
```

## Usage Guide

### Managing Runtime Variables

1. **Navigate** to the Runtime Variables section
2. **Filter** by service, scope, or status as needed
3. **Click Edit** on any variable to modify its value
4. **Provide reason** for changes (required for audit)
5. **Submit** - changes may require approval based on sensitivity

### Managing Feature Flags

1. **Navigate** to the Feature Flags section
2. **Use toggles** to enable/disable features instantly
3. **Adjust rollout percentages** using sliders
4. **Monitor impact** through real-time metrics
5. **Rollback** if issues are detected

### Approval Workflows

1. **Sensitive changes** trigger approval requests
2. **Check notifications** for pending approvals
3. **Review changes** in the approval interface
4. **Approve or reject** with detailed reasoning
5. **Audit trail** maintains complete history

## Security Considerations

### Access Control
- **Authentication Required**: All operations require valid JWT
- **Role Validation**: Actions limited by user roles and permissions
- **IP Whitelisting**: Optional IP-based access restrictions

### Data Protection
- **Encryption**: Sensitive data encrypted at rest and in transit
- **Audit Logging**: All actions logged with user context
- **Data Masking**: PII and secrets automatically masked

### Compliance
- **SOX Compliance**: Financial configuration changes logged
- **GDPR Compliance**: User data handling follows privacy regulations
- **Security Standards**: OWASP guidelines implemented

## Monitoring & Analytics

### Key Metrics
- **Configuration Changes**: Rate of variable updates
- **Approval Times**: Average time for approval workflows
- **Error Rates**: Failed configuration attempts
- **User Activity**: Dashboard usage patterns

### Alerts
- **Security Violations**: Unauthorized access attempts
- **Approval Delays**: Stuck approval workflows
- **Configuration Drift**: Unapproved changes detected

## Troubleshooting

### Common Issues

#### API Connection Failed
```bash
# Check API service status
curl http://localhost:3000/api/health

# Verify environment variables
echo $NEXT_PUBLIC_API_BASE_URL
```

#### Permission Denied
- Verify user role assignments
- Check approval workflow status
- Review audit logs for access attempts

#### Real-time Updates Not Working
- Check WebSocket connection
- Verify browser support
- Review network connectivity

## Contributing

### Code Standards
- **TypeScript**: Strict type checking enabled
- **ESLint**: Code quality enforced
- **Prettier**: Consistent code formatting

### Testing
```bash
# Run unit tests
npm run test

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e
```

### Deployment
```bash
# Build and deploy
npm run build
npm run deploy
```

## Related Documentation

- [Control Plane API Documentation](../../oas/Master_OpenAPI.yaml)
- [Runtime Variables Catalog](../../runtime/RUNTIME_VARS_CATALOG.csv)
- [Information Architecture](./specs/DASH-SSOT-IA.md)
- [Security Guidelines](../../security/README.md)

---

**Version**: 1.0.0
**Last Updated**: 2025-11-24
**Maintainers**: BThwani Platform Team
