# ==========================================================
# PostgreSQL Full Health Check (Service + CLI + DB + Migrations)
# For use inside Cursor Terminal (pwsh 7+)
# ==========================================================

$ErrorActionPreference = "Continue"

Write-Host "=== PostgreSQL FULL HEALTH CHECK ===" -ForegroundColor Cyan

# 0) Verify repo root
Write-Host "`n[0] Verifying repo root..."
if (-not (Test-Path .\package.json) -or -not (Test-Path .\infra\db)) {
    Write-Host "⚠️ You are NOT at the expected repo root (bthwani-platform)." -ForegroundColor Yellow
    Write-Host "   Make sure you ran: cd 'C:\\Users\\b\\Documents\\GitHub\\bthwani-platform'" -ForegroundColor Yellow
} else {
    Write-Host "✅ Repo root looks correct." -ForegroundColor Green
}

# 1) Environment info
Write-Host "`n[1] Environment info..."
Write-Host ("PowerShell: " + $PSVersionTable.PSVersion)
Write-Host ("OS       : " + [System.Environment]::OSVersion.VersionString)
Write-Host ("PWD      : " + (Get-Location).Path)

# 2) PostgreSQL Windows service
Write-Host "`n[2] Checking PostgreSQL Windows service..."
$service = Get-Service -Name postgresql* -ErrorAction SilentlyContinue
if ($null -eq $service) {
    Write-Host "❌ No PostgreSQL service found (maybe not installed or different name)." -ForegroundColor Red
} else {
    Write-Host ("Service Name: " + $service.Name)
    Write-Host ("Status      : " + $service.Status)
    if ($service.Status -ne 'Running') {
        Write-Host "⚠️ Service is not running. Start it from Services.msc or with:" -ForegroundColor Yellow
        Write-Host ("   Start-Service " + $service.Name) -ForegroundColor Yellow
    } else {
        Write-Host "✅ PostgreSQL service is running." -ForegroundColor Green
    }
}

# 3) Port 5432 connectivity
Write-Host "`n[3] Checking TCP connectivity to localhost:5432..."
$portOk = $false
try {
    if (Get-Command Test-NetConnection -ErrorAction SilentlyContinue) {
        $tnc = Test-NetConnection -ComputerName "127.0.0.1" -Port 5432 -WarningAction SilentlyContinue
        if ($tnc.TcpTestSucceeded) {
            $portOk = $true
        }
    } else {
        $client = New-Object System.Net.Sockets.TcpClient
        $asyncResult = $client.BeginConnect("127.0.0.1", 5432, $null, $null)
        $wait = $asyncResult.AsyncWaitHandle.WaitOne(2000, $false)
        if ($wait -and $client.Connected) {
            $portOk = $true
        }
        $client.Close()
    }
} catch {
    $portOk = $false
}

if ($portOk) {
    Write-Host "✅ Port 5432 is reachable on localhost." -ForegroundColor Green
} else {
    Write-Host "⚠️ Port 5432 is NOT reachable on localhost (check firewall / config)." -ForegroundColor Yellow
}

# 4) Locate psql (PATH + registry + hardcoded fallback)
Write-Host "`n[4] Locating psql client..."
$psqlCmd = Get-Command psql -ErrorAction SilentlyContinue
$psqlExe = $null

if ($psqlCmd) {
    $psqlExe = $psqlCmd.Source
    Write-Host "✅ psql found in PATH at: $psqlExe" -ForegroundColor Green
} else {
    Write-Host "⚠️ psql not found in PATH, trying to discover via registry..." -ForegroundColor Yellow

    $binCandidates = @()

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
        $candidate = $binCandidates[0]
        $candidatePsql = Join-Path $candidate "psql.exe"
        if (Test-Path $candidatePsql) {
            $psqlExe = $candidatePsql
            Write-Host "✅ Using psql at: $psqlExe" -ForegroundColor Green
        }
    }

    # Hardcoded fallback for Windows
    if (-not $psqlExe) {
        $fallbacks = @(
            "C:\Program Files\PostgreSQL\16\bin\psql.exe",
            "C:\Program Files\PostgreSQL\15\bin\psql.exe"
        )
        foreach ($fb in $fallbacks) {
            if (Test-Path $fb) {
                $psqlExe = $fb
                Write-Host "✅ Using fallback psql at: $psqlExe" -ForegroundColor Green
                break
            }
        }
    }

    if (-not $psqlExe) {
        Write-Host "❌ Could not find psql. Add PostgreSQL 'bin' to PATH or adjust fallback paths." -ForegroundColor Red
        Write-Host "   Typical path (for v16): C:\Program Files\PostgreSQL\16\bin" -ForegroundColor Yellow
    }
}

# 5) psql version
if ($psqlExe) {
    Write-Host "`n[5] Checking psql version..."
    & "$psqlExe" --version
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ psql is working." -ForegroundColor Green
    } else {
        Write-Host "❌ psql exists but failed to run." -ForegroundColor Red
    }
} else {
    Write-Host "`n[5] Skipping psql version check because psql was not found." -ForegroundColor Yellow
}

# 6) Resolve DB connection parameters (use pg-prefixed names to avoid $Host conflict)
Write-Host "`n[6] Resolving DB connection parameters..."

# Defaults
$pgHost = "127.0.0.1"
$pgPort = 5432
$pgUser = "postgres"
$pgDb   = "postgres"

# Prefer environment variables if set
if ($env:PGHOST)     { $pgHost = $env:PGHOST }
if ($env:PGPORT)     { [int]::TryParse($env:PGPORT, [ref]$pgPort) | Out-Null }
if ($env:PGUSER)     { $pgUser = $env:PGUSER }
if ($env:PGDATABASE) { $pgDb   = $env:PGDATABASE }

Write-Host ("PG Host : " + $pgHost)
Write-Host ("PG Port : " + $pgPort)
Write-Host ("PG User : " + $pgUser)
Write-Host ("PG DB   : " + $pgDb)

if (-not $env:PGPASSWORD) {
    Write-Host "⚠️ PGPASSWORD is not set. DB connection test may fail if password is required." -ForegroundColor Yellow
} else {
    Write-Host "✅ PGPASSWORD is set in this session." -ForegroundColor Green
}

# 7) Test DB connection with a detailed query
Write-Host "`n[7] Testing DB connection (detailed)..."
if (-not $psqlExe) {
    Write-Host "❌ Cannot test DB connection because psql was not found." -ForegroundColor Red
} else {
    $query = "SELECT current_database() AS db, current_user AS user, inet_server_addr() AS host, inet_server_port() AS port, version() AS version;"
    & "$psqlExe" -h $pgHost -p $pgPort -U $pgUser -d $pgDb -c $query
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ DB connection successful with given parameters." -ForegroundColor Green
    } else {
        Write-Host "❌ DB connection failed. Check host/port/user/password/database." -ForegroundColor Red
    }
}

# 8) Check migrations folder and count
Write-Host "`n[8] Checking migrations folder (infra/db/MIGRATIONS)..."
$migrationsPath = ".\infra\db\MIGRATIONS"
if (Test-Path $migrationsPath) {
    $files = Get-ChildItem $migrationsPath -File
    $count = ($files | Measure-Object).Count
    Write-Host ("✅ Migrations folder exists at: " + $migrationsPath) -ForegroundColor Green
    Write-Host ("   Total migration files: " + $count)
    $files | Select-Object -First 10 | ForEach-Object {
        Write-Host ("   - " + $_.Name)
    }
} else {
    Write-Host "❌ Migrations folder NOT found at: infra/db/MIGRATIONS" -ForegroundColor Red
}

# 9) Summary
Write-Host "`n[9] SUMMARY:" -ForegroundColor Cyan
Write-Host "- Service running       : " -NoNewline
if ($service -and $service.Status -eq 'Running') { Write-Host "YES" -ForegroundColor Green } else { Write-Host "NO" -ForegroundColor Red }

Write-Host "- Port 5432 reachable   : " -NoNewline
if ($portOk) { Write-Host "YES" -ForegroundColor Green } else { Write-Host "NO" -ForegroundColor Yellow }

Write-Host "- psql available        : " -NoNewline
if ($psqlExe) { Write-Host "YES ($psqlExe)" -ForegroundColor Green } else { Write-Host "NO" -ForegroundColor Red }

Write-Host "- Migrations folder ok  : " -NoNewline
if (Test-Path $migrationsPath) { Write-Host "YES" -ForegroundColor Green } else { Write-Host "NO" -ForegroundColor Red }

Write-Host "`n=== PostgreSQL FULL HEALTH CHECK COMPLETED ===" -ForegroundColor Cyan
