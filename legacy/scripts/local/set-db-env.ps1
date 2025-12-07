# BThwani Platform - Local Database Environment Setup
# This script sets up environment variables for local PostgreSQL development
# Run this script at the start of each PowerShell session

Write-Host "Setting up local database environment variables..." -ForegroundColor Green

# Database connection settings
$env:DB_HOST = "localhost"
$env:DB_PORT = "5432"
$env:DB_USER = "postgres"
$env:DB_PASSWORD = "774182730"
$env:DB_NAME = "bthwani_platform"

# Display current settings (without showing the password)
Write-Host "Database Environment Variables Set:" -ForegroundColor Cyan
Write-Host "  DB_HOST:     $env:DB_HOST"
Write-Host "  DB_PORT:     $env:DB_PORT"
Write-Host "  DB_USER:     $env:DB_USER"
Write-Host "  DB_PASSWORD: [HIDDEN]"
Write-Host "  DB_NAME:     $env:DB_NAME"

# Test the connection (optional)
Write-Host "`nTesting database connection..." -ForegroundColor Yellow
try {
    # Simple connection test using psql
    $testResult = & "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -d bthwani_platform -c "SELECT version();" 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database connection successful!" -ForegroundColor Green
    } else {
        Write-Host "❌ Database connection failed. Please check PostgreSQL service." -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Could not test database connection. Please ensure PostgreSQL is running." -ForegroundColor Red
}

Write-Host "`nEnvironment setup complete. You can now run migration commands." -ForegroundColor Green
Write-Host "Example: pnpm run migration:pending" -ForegroundColor Gray
