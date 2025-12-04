# Libraries

This directory contains shared libraries used across the platform.

## Structure

- `shared/` - Shared utilities and helpers
- `ui-kit/` - UI components library
- `core/` - Core business logic
- `design-system/` - Design tokens and styles
- `api-types/` - Generated TypeScript types from OpenAPI
- `api-clients/` - Generated API clients from OpenAPI

## Usage

Import libraries using TypeScript path aliases:

```typescript
import { something } from '@bthwani/shared';
import { Component } from '@bthwani/ui-kit';
```

## More Information

See `docs/STRUCTURE_GUIDE.md` for detailed architecture information.
