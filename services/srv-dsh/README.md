# SRV-DSH - Delivery & Shopping Service

**Service Code:** `SRV-DSH-01`  
**Version:** `2.2.0`  
**Status:** READY

---

## Overview

**DSH** is the delivery and shopping service for the BThwani platform. It provides order management, partner management, captain management, customer management, and includes the Thwani (ثواني) instant help submodule.

## Architecture

### Directory Structure

```
services/srv-dsh/src/
├── domain/              # Domain models and business rules
├── application/         # Application services (use cases)
│   ├── services/
│   └── thwani/         # Thwani submodule (SRV-DSH-02)
├── infrastructure/      # Data access and external integrations
│   ├── entities/        # MikroORM entities
│   └── repositories/    # Data repositories
├── interfaces/          # API layer
│   ├── controllers/    # HTTP controllers
│   └── dto/            # Data Transfer Objects
├── config/              # Service-specific configuration
└── tests/               # Service-specific tests
```

### Entities

- **OrderEntity**: Delivery orders
- **DshCategoryEntity**: Order categories
- **OrderChatMessageEntity**: Order chat messages
- **OrderNoteEntity**: Order notes

### Services

- **DshOrdersService**: Order management
- **DshCustomersService**: Customer management
- **DshPartnersService**: Partner management
- **DshCaptainsService**: Captain management
- **DshCategoryService**: Category management
- **DshOrderChatService**: Order chat
- **DshOrderNotesService**: Order notes
- **DshIncentivesService**: Incentives management

### Adapters

- **ThwaniWalletAdapter**: WLT service integration for Thwani submodule (`application/thwani/adapters/`)
- **ThwaniNotificationAdapter**: Notifications service integration for Thwani submodule (`application/thwani/adapters/`)

### Controllers

- **DshOrdersController**: Orders API (`/api/dsh/orders`)
- **DshCustomersController**: Customers API (`/api/dsh/customers`)
- **DshPartnersController**: Partners API (`/api/dsh/partners`)
- **DshCaptainsController**: Captains API (`/api/dsh/captains`)
- **DshCategoriesController**: Categories API (`/api/dsh/categories`)
- **DshOrderChatController**: Order chat API (`/api/dsh/orders/:id/chat`)
- **DshOrderNotesController**: Order notes API (`/api/dsh/orders/:id/notes`)

## Thwani Submodule

The **Thwani** (ثواني) submodule provides instant help requests. See `services/srv-dsh/src/application/thwani/README.md` for details.

## Features

- Order management
- Partner management
- Captain management
- Customer management
- Order chat and notes
- Category management
- Incentives management
- Thwani instant help requests

## Bridge Module

The NestJS bridge module is located at `src/modules/dsh/dsh.module.ts` and imports all components from `services/srv-dsh/src/**`.

## References

- **OpenAPI**: `oas/services/dsh/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-dsh.md`
- **Bridge Module**: `src/modules/dsh/dsh.module.ts`
- **Thwani Submodule**: `services/srv-dsh/src/application/thwani/README.md`

