# Fix Structure to 100% Compliance - Automatic Execution

param(
    [switch]$DryRun = $false
)

Write-Host "=== Fix Structure to 100% Compliance ===" -ForegroundColor Cyan
Write-Host ""

$errors = @()
$actions = @()

# Create backup
$backupDir = "backups/structure_fix_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
if (-not $DryRun) {
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    Write-Host "Backup directory: $backupDir" -ForegroundColor Cyan
    Write-Host ""
}

# 1. Move libs/shared/api-types/ → libs/api-types/
Write-Host "1. Moving libs/shared/api-types/ → libs/api-types/..." -ForegroundColor Yellow
if (Test-Path "libs/shared/api-types") {
    if (-not $DryRun) {
        try {
            # Backup
            Copy-Item -Path "libs/shared/api-types" -Destination "$backupDir/api-types" -Recurse -Force -ErrorAction SilentlyContinue
            
            # Move
            Move-Item -Path "libs/shared/api-types" -Destination "libs/api-types" -Force
            $actions += "Moved libs/shared/api-types/ -> libs/api-types/"
            Write-Host "  ✅ Moved successfully" -ForegroundColor Green
        } catch {
            $errors += "Failed to move libs/shared/api-types: $_"
            Write-Host "  ❌ Error: $_" -ForegroundColor Red
        }
    } else {
        $actions += "Would move libs/shared/api-types/ -> libs/api-types/"
        Write-Host "  Would move" -ForegroundColor Gray
    }
} else {
    Write-Host "  ⚠️ Source not found" -ForegroundColor Yellow
}

# 2. Move libs/shared/api-clients/ → libs/api-clients/
Write-Host "2. Moving libs/shared/api-clients/ → libs/api-clients/..." -ForegroundColor Yellow
if (Test-Path "libs/shared/api-clients") {
    if (-not $DryRun) {
        try {
            # Backup
            Copy-Item -Path "libs/shared/api-clients" -Destination "$backupDir/api-clients" -Recurse -Force -ErrorAction SilentlyContinue
            
            # Move
            Move-Item -Path "libs/shared/api-clients" -Destination "libs/api-clients" -Force
            $actions += "Moved libs/shared/api-clients/ -> libs/api-clients/"
            Write-Host "  ✅ Moved successfully" -ForegroundColor Green
        } catch {
            $errors += "Failed to move libs/shared/api-clients: $_"
            Write-Host "  ❌ Error: $_" -ForegroundColor Red
        }
    } else {
        $actions += "Would move libs/shared/api-clients/ -> libs/api-clients/"
        Write-Host "  Would move" -ForegroundColor Gray
    }
} else {
    Write-Host "  ⚠️ Source not found" -ForegroundColor Yellow
}

# 3. Create libs/core/
Write-Host "3. Creating libs/core/..." -ForegroundColor Yellow
if (-not (Test-Path "libs/core")) {
    if (-not $DryRun) {
        try {
            New-Item -ItemType Directory -Path "libs/core" -Force | Out-Null
            New-Item -ItemType File -Path "libs/core/README.md" -Value "# Core Library`n`nGuards, Interceptors, and Configuration modules." -Force | Out-Null
            $actions += "Created libs/core/"
            Write-Host "  ✅ Created successfully" -ForegroundColor Green
        } catch {
            $errors += "Failed to create libs/core: $_"
            Write-Host "  ❌ Error: $_" -ForegroundColor Red
        }
    } else {
        $actions += "Would create libs/core/"
        Write-Host "  Would create" -ForegroundColor Gray
    }
} else {
    Write-Host "  ✅ Already exists" -ForegroundColor Green
}

# 4. Create libs/design-system/
Write-Host "4. Creating libs/design-system/..." -ForegroundColor Yellow
if (-not (Test-Path "libs/design-system")) {
    if (-not $DryRun) {
        try {
            New-Item -ItemType Directory -Path "libs/design-system" -Force | Out-Null
            New-Item -ItemType File -Path "libs/design-system/README.md" -Value "# Design System Library`n`nDSYS tokens and theme configuration (SSoT for design)." -Force | Out-Null
            $actions += "Created libs/design-system/"
            Write-Host "  ✅ Created successfully" -ForegroundColor Green
        } catch {
            $errors += "Failed to create libs/design-system: $_"
            Write-Host "  ❌ Error: $_" -ForegroundColor Red
        }
    } else {
        $actions += "Would create libs/design-system/"
        Write-Host "  Would create" -ForegroundColor Gray
    }
} else {
    Write-Host "  ✅ Already exists" -ForegroundColor Green
}

# 5. Create libs/ui-kit/
Write-Host "5. Creating libs/ui-kit/..." -ForegroundColor Yellow
if (-not (Test-Path "libs/ui-kit")) {
    if (-not $DryRun) {
        try {
            New-Item -ItemType Directory -Path "libs/ui-kit" -Force | Out-Null
            New-Item -ItemType File -Path "libs/ui-kit/README.md" -Value "# UI Kit Library`n`nShared UI components for React Native and React." -Force | Out-Null
            $actions += "Created libs/ui-kit/"
            Write-Host "  ✅ Created successfully" -ForegroundColor Green
        } catch {
            $errors += "Failed to create libs/ui-kit: $_"
            Write-Host "  ❌ Error: $_" -ForegroundColor Red
        }
    } else {
        $actions += "Would create libs/ui-kit/"
        Write-Host "  Would create" -ForegroundColor Gray
    }
} else {
    Write-Host "  ✅ Already exists" -ForegroundColor Green
}

# 6. Move registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv → registry/master-ops/
Write-Host "6. Moving Universe file to registry/master-ops/..." -ForegroundColor Yellow
if (Test-Path "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv") {
    if (-not $DryRun) {
        try {
            # Ensure master-ops directory exists
            if (-not (Test-Path "registry/master-ops")) {
                New-Item -ItemType Directory -Path "registry/master-ops" -Force | Out-Null
            }
            
            # Backup
            Copy-Item -Path "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv" -Destination "$backupDir/Master_OPERATIONS_UNIVERSE_normalized.csv" -Force -ErrorAction SilentlyContinue
            
            # Move
            Move-Item -Path "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv" -Destination "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv" -Force
            $actions += "Moved Universe file to registry/master-ops/"
            Write-Host "  ✅ Moved successfully" -ForegroundColor Green
        } catch {
            $errors += "Failed to move Universe file: $_"
            Write-Host "  ❌ Error: $_" -ForegroundColor Red
        }
    } else {
        $actions += "Would move Universe file to registry/master-ops/"
        Write-Host "  Would move" -ForegroundColor Gray
    }
} else {
    Write-Host "  ⚠️ Source file not found" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "Actions completed: $($actions.Count)" -ForegroundColor Green
Write-Host "Errors: $($errors.Count)" -ForegroundColor $(if ($errors.Count -eq 0) { "Green" } else { "Red" })

if ($actions.Count -gt 0) {
    Write-Host ""
    Write-Host "Actions:" -ForegroundColor Yellow
    foreach ($action in $actions) {
        Write-Host "  $action" -ForegroundColor Gray
    }
}

if ($errors.Count -gt 0) {
    Write-Host ""
    Write-Host "Errors:" -ForegroundColor Red
    foreach ($error in $errors) {
        Write-Host "  $error" -ForegroundColor Red
    }
}

if (-not $DryRun) {
    Write-Host ""
    Write-Host "Backup location: $backupDir" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "=== Fix Complete ===" -ForegroundColor Green
