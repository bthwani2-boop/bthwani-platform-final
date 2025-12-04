# Production Deployment Script for ARB & SND Services (PowerShell)
# Date: 2025-01-15

$ErrorActionPreference = "Stop"

# Configuration
$DB_HOST = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
$DB_PORT = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }
$DB_NAME = if ($env:DB_NAME) { $env:DB_NAME } else { "bthwani" }
$DB_USER = if ($env:DB_USER) { $env:DB_USER } else { "postgres" }
$BACKUP_DIR = if ($env:BACKUP_DIR) { $env:BACKUP_DIR } else { "./backups" }

Write-Host "========================================" -ForegroundColor Green
Write-Host "Production Deployment Script" -ForegroundColor Green
Write-Host "ARB & SND Services" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Step 1: Backup
Write-Host "Step 1: Creating database backup..." -ForegroundColor Yellow
if (-not (Test-Path $BACKUP_DIR)) {
    New-Item -ItemType Directory -Path $BACKUP_DIR | Out-Null
}
$BACKUP_FILE = "$BACKUP_DIR/backup_before_production_$(Get-Date -Format 'yyyyMMdd_HHmmss').sql"
try {
    $env:PGPASSWORD = if ($env:PGPASSWORD) { $env:PGPASSWORD } else { Read-Host "Enter database password" -AsSecureString | ConvertFrom-SecureString }
    pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $BACKUP_FILE
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Backup created: $BACKUP_FILE" -ForegroundColor Green
        Write-Host ""
    } else {
        Write-Host "[ERROR] Backup failed!" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "[ERROR] Backup failed: $_" -ForegroundColor Red
    exit 1
}

# Step 2: Verify database connection
Write-Host "Step 2: Verifying database connection..." -ForegroundColor Yellow
try {
    psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT version();" | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Database connection verified" -ForegroundColor Green
        Write-Host ""
    } else {
        Write-Host "[ERROR] Database connection failed!" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "[ERROR] Database connection failed: $_" -ForegroundColor Red
    exit 1
}

# Step 3: Run migrations
Write-Host "Step 3: Running migrations..." -ForegroundColor Yellow
try {
    npm run migration:up
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Migrations completed successfully" -ForegroundColor Green
        Write-Host ""
    } else {
        Write-Host "[ERROR] Migrations failed!" -ForegroundColor Red
        Write-Host "You can rollback using the backup: $BACKUP_FILE" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "[ERROR] Migrations failed: $_" -ForegroundColor Red
    Write-Host "You can rollback using the backup: $BACKUP_FILE" -ForegroundColor Yellow
    exit 1
}

# Step 4: Verify tables
Write-Host "Step 4: Verifying tables..." -ForegroundColor Yellow

# Check SND providers table
try {
    psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT COUNT(*) FROM snd_providers;" | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] snd_providers table exists" -ForegroundColor Green
    } else {
        Write-Host "[ERROR] snd_providers table not found!" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "[ERROR] snd_providers table verification failed: $_" -ForegroundColor Red
    exit 1
}

# Check ARB amendments table
try {
    psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT COUNT(*) FROM booking_amendments;" | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] booking_amendments table exists" -ForegroundColor Green
    } else {
        Write-Host "[WARNING] booking_amendments table not found (may already exist)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "[WARNING] booking_amendments table verification failed (may already exist)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Deployment completed successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Test API endpoints"
Write-Host "2. Monitor scheduled jobs"
Write-Host "3. Check application logs"
Write-Host ""
Write-Host "Backup location: $BACKUP_FILE" -ForegroundColor Yellow
Write-Host ""

