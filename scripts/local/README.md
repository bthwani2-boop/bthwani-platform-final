# Local Development Scripts

This directory contains scripts for local development setup and configuration.

## Database Environment Setup

### `set-db-env.ps1`

Sets up the required environment variables for local PostgreSQL database connection.

**Usage:**

```powershell
# From project root
. .\scripts\local\set-db-env.ps1

# Then run migration commands
pnpm run migration:pending
pnpm run migration:up
```

**What it does:**
- Sets `DB_HOST=localhost`
- Sets `DB_PORT=5432`
- Sets `DB_USER=postgres`
- Sets `DB_PASSWORD=774182730`
- Sets `DB_NAME=bthwani_platform`
- Tests the database connection

### Environment Variables

The script sets these environment variables for MikroORM:

```powershell
$env:DB_HOST     = "localhost"
$env:DB_PORT     = "5432"
$env:DB_USER     = "postgres"
$env:DB_PASSWORD = "774182730"
$env:DB_NAME     = "bthwani_platform"
```

These override the defaults in `mikro-orm.config.ts`.

### Security Note

⚠️ **Important:** This script contains database credentials. Do not commit it to version control.

### Troubleshooting

If you get authentication errors:
1. Run the script again in the same PowerShell session
2. Ensure PostgreSQL service is running: `Get-Service postgresql-x64-16`
3. Verify the password matches your PostgreSQL setup

### Alternative: Manual Setup

You can also set variables manually in each PowerShell session:

```powershell
$env:DB_HOST = "localhost"
$env:DB_PORT = "5432"
$env:DB_USER = "postgres"
$env:DB_PASSWORD = "774182730"
$env:DB_NAME = "bthwani_platform"
```
