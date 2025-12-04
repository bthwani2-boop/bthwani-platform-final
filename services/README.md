# Services

This directory contains all backend microservices for the BThwani Platform.

## Structure

Each service follows the structure:
- `src/` - Service source code
- `package.json` - Service dependencies
- `tsconfig.json` - TypeScript configuration

## Available Services

Run `npx nx show projects` to see all registered services.

## Running Services

```bash
# Run a specific service
npx nx serve srv-dsh

# Build a service
npx nx build srv-dsh

# Test a service
npx nx test srv-dsh
```

## More Information

See `docs/SERVICES_MATRIX.md` for detailed service documentation.
