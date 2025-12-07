# ==========================================================
# PostgreSQL Setup Check for Dev Environment (Cursor + pwsh)
# ==========================================================

Write-Host "=== PostgreSQL Setup Check (Dev) ===" -ForegroundColor Cyan

# 0) Verify repo root
Write-Host "`n[0] Verifying repo root..."
if (-not (Test-Path .\package.json) -or -not (Test-Path .\infra\db)) {
    Write-Host "⚠️ You are NOT at the expected repo root (bthwani-platform)." -ForegroundColor Yellow
    Write-Host "   Make sure you ran: cd 'C:\\Users\\b\\Documents\\GitHub\\bthwani-platform'" -ForegroundColor Yellow
} else {
    Write-Host "✅ Repo root looks correct." -ForegroundColor Green
}

# 1) Show basic environment info
Write-Host "`n[1] Environment info..."
Write-Host ("PowerShell: " + $PSVersionTable.PSVersion)
Write-Host ("OS: " + [System.Environment]::OSVersion.VersionString)

# 2) Check PostgreSQL service status
Write-Host "`n[2] Checking PostgreSQL service..."
$service = Get-Service -Name postgresql* -ErrorAction SilentlyContinue
if ($null -eq $service) {
    Write-Host "❌ No PostgreSQL service found (maybe not installed or different name)." -ForegroundColor Red
} else {
    Write-Host ("Service Name: " + $service.Name)
    Write-Host ("Status      : " + $service.Status)
    if ($service.Status -ne 'Running') {
        Write-Host "⚠️ Service is not running. Start it from Services.msc or with:" -ForegroundColor Yellow
        Write-Host "   Start-Service $($service.Name)" -ForegroundColor Yellow
    } else {
        Write-Host "✅ PostgreSQL service is running." -ForegroundColor Green
    }
}

# 3) Locate psql (PATH or Registry)
Write-Host "`n[3] Locating psql client..."
$psqlCmd = Get-Command psql -ErrorAction SilentlyContinue

$psqlExe = $null
if ($psqlCmd) {
    $psqlExe = $psqlCmd.Source
    Write-Host "✅ psql found in PATH at: $psqlExe" -ForegroundColor Green
} else {
    Write-Host "⚠️ psql not found in PATH, trying to discover installation via registry..." -ForegroundColor Yellow

    $binCandidates = @()

    # Try standard PostgreSQL registry path (64-bit)
    try {
        $installKeys = Get-ChildItem "HKLM:\SOFTWARE\PostgreSQL\Installations" -ErrorAction SilentlyContinue
        foreach ($key in $installKeys) {
            $props = Get-ItemProperty $key.PSPath -ErrorAction SilentlyContinue
            if ($props.BinDir) {
                $binCandidates += $props.BinDir
            } elseif ($props.InstallLocation) {
                $binCandidates += (Join-Path $props.InstallLocation "bin")
            }
        }
    } catch {
        # ignore registry errors
    }

    $binCandidates = $binCandidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -Unique

    if ($binCandidates.Count -gt 0) {
        Write-Host "Found possible PostgreSQL bin directories:" -ForegroundColor Green
        $binCandidates | ForEach-Object { Write-Host (" - " + $_) }

        # Try first candidate
        $candidate = $binCandidates[0]
        $candidatePsql = Join-Path $candidate "psql.exe"
        if (Test-Path $candidatePsql) {
            $psqlExe = $candidatePsql
            Write-Host "✅ Using psql at: $psqlExe" -ForegroundColor Green
        }
    } else {
        Write-Host "❌ Could not auto-discover psql. You may need to add PostgreSQL 'bin' to PATH." -ForegroundColor Red
        Write-Host "   Typical path (for v16): C:\Program Files\PostgreSQL\16\bin" -ForegroundColor Yellow
    }
}

# 4) Show psql version (if found)
if ($psqlExe) {
    Write-Host "`n[4] Checking psql version..."
    & "$psqlExe" --version
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ psql is working." -ForegroundColor Green
    } else {
        Write-Host "❌ psql exists but failed to run." -ForegroundColor Red
    }
} else {
    Write-Host "`n[4] Skipping psql version check because psql was not found." -ForegroundColor Yellow
}

# 5) Optional: test DB connection if PGPASSWORD is already set
Write-Host "`n[5] Testing DB connection (optional)..."
if (-not $env:PGPASSWORD) {
    Write-Host "⚠️ Environment variable PGPASSWORD is not set. Skipping DB connection test." -ForegroundColor Yellow
    Write-Host "   If you want to test connection, set it first in this terminal, for example:" -ForegroundColor Yellow
    Write-Host "   $env:PGPASSWORD = 'YOUR_DB_PASSWORD_HERE'" -ForegroundColor Yellow
} elseif (-not $psqlExe) {
    Write-Host "❌ Cannot test DB connection because psql was not found." -ForegroundColor Red
} else {
    & "$psqlExe" -U postgres -d postgres -c "SELECT version();" 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ PostgreSQL connection successful (SELECT version())." -ForegroundColor Green
    } else {
        Write-Host "❌ DB connection failed. Check user/password/host/port." -ForegroundColor Red
    }
}

# 6) Check central migrations folder (infra/db/MIGRATIONS)
Write-Host "`n[6] Checking migrations folder (infra/db/MIGRATIONS)..."
$migrationsPath = ".\infra\db\MIGRATIONS"
if (Test-Path $migrationsPath) {
    Write-Host "✅ Migrations folder exists at: $migrationsPath" -ForegroundColor Green
    $files = Get-ChildItem $migrationsPath -File | Select-Object -First 10
    if ($files) {
        Write-Host "Some migration files:" -ForegroundColor Cyan
        $files | ForEach-Object { Write-Host (" - " + $_.Name) }
    } else {
        Write-Host "⚠️ Folder exists but no migration files found." -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ Migrations folder NOT found at: $migrationsPath" -ForegroundColor Red
}

Write-Host "`n=== PostgreSQL Setup Check Completed ===" -ForegroundColor Cyan
