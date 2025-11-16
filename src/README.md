# Source Code Structure

This directory contains the runtime implementation of the BThwani platform services.

## Directory Layout

```
src/
  core/            # Global pipes, filters, interceptors, guards, logger
  shared/          # Cross-cutting services, adapters, utils
  modules/          # Bridge modules for NestJS compatibility
    <service>/      # Bridge modules (e.g., dsh.module.ts, amn.module.ts)
      <service>.module.ts  # Imports from services/srv-<code>/src/**
      adapters/     # Bridge adapters (if needed)
  config/          # Global configuration
  app.module.ts    # Root NestJS module

services/          # Service implementations (monorepo structure)
  srv-<code>/      # Service code (e.g., srv-dsh, srv-amn)
    src/
      domain/      # Domain models and business rules
      application/  # Application services (use cases)
      infrastructure/  # Data access and external integrations
      interfaces/   # API layer (controllers, DTOs)
      config/       # Service-specific configuration
      tests/        # Service-specific tests
```

## Core Module

The `core/` module provides cross-cutting concerns:

- **Filters**: `AllExceptionsFilter` - Maps exceptions to RFC7807 Problem responses
- **Middlewares**: `RequestIdMiddleware` - Adds request ID to all requests
- **Services**: `LoggerService` - Structured JSON logging

## Shared Module

The `shared/` module contains utilities and adapters used across services:

- Adapters (email, cache, storage)
- Mappers
- Common utilities

## Service Modules (Bridge Pattern)

**Important**: The actual service implementations are located in `services/srv-<code>/src/**`.

The `src/modules/<service>/` directories contain **bridge modules** that:
- Import components from `services/srv-<code>/src/**`
- Provide NestJS module compatibility
- Allow gradual migration without breaking existing code

### Example Structure

```
services/srv-dsh/src/          # Actual service implementation
  ├── domain/
  ├── application/
  ├── infrastructure/
  ├── interfaces/
  ├── config/
  └── tests/

src/modules/dsh/               # Bridge module
  └── dsh.module.ts           # Imports from services/srv-dsh/src/**
```

### Service Implementation Structure

Each service in `services/srv-<code>/src/` follows a layered architecture:

- **Domain**: Domain models and business rules
- **Application**: Application services (use cases)
- **Infrastructure**: Data access (entities, repositories) and external integrations (adapters)
- **Interfaces**: API layer (controllers, DTOs)
- **Config**: Service-specific configuration
- **Tests**: Service-specific unit tests

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run start:dev

# Run tests
npm test

# Build for production
npm run build
```

## Configuration

Environment variables are loaded from `.env` files. See `docs/Guidancefiles/ReposiGOV.mdc` for required variables.
