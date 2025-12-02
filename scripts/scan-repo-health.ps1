$ErrorActionPreference = "Stop"

$Root = (Resolve-Path ".").Path

Write-Host "=== [SCAN] Repo health & legacy files ===" -ForegroundColor Cyan
Write-Host "Root: $Root"
Write-Host ""

# 1) Master_OpenAPI.* duplicates
Write-Host "-> Checking for Master_OpenAPI.* duplicates..." -ForegroundColor Yellow
$masterFiles = Get-ChildItem -Path $Root -Recurse -File -Filter "Master_OpenAPI.*" -ErrorAction SilentlyContinue

if ($masterFiles.Count -eq 0) {
    Write-Host "  No Master_OpenAPI.* files found." -ForegroundColor Green
} else {
    $masterFiles |
        Select-Object FullName, Length |
        Format-Table -AutoSize
}
Write-Host ""

# 2) Lock files (package-lock.json / yarn.lock / pnpm-lock.*)
Write-Host "-> Checking for lock files (package-lock.json, yarn.lock, pnpm-lock.*)..." -ForegroundColor Yellow
$lockFiles = Get-ChildItem -Path $Root -Recurse -File -Include "package-lock.json","yarn.lock","pnpm-lock.yaml","pnpm-lock.yml" -ErrorAction SilentlyContinue |
    Where-Object { -not $_.FullName.Contains("node_modules") }

if ($lockFiles.Count -eq 0) {
    Write-Host "  No extra lock files found (outside node_modules)." -ForegroundColor Green
} else {
    $lockFiles |
        Select-Object FullName, Length |
        Format-Table -AutoSize
}
Write-Host ""

# 3) Web / apps structure (لرؤية الازدواج في الشجرة)
Write-Host "-> Web & Apps key directories (to inspect structure/duplicates)..." -ForegroundColor Yellow

$pathsToCheck = @(
    "web\website",
    "web\webapp",
    "web\dashboards",
    "dashboards\dash-admin",
    "dashboards\dash-ssot",
    "apps\web-site",
    "apps\app-user\TempProject"
)

$pathsToCheck | ForEach-Object {
    $p = Join-Path $Root $_
    if (Test-Path $p) {
        Write-Host ("  [EXISTS] " + $_) -ForegroundColor Cyan
    } else {
        Write-Host ("  [MISS]   " + $_)
    }
}
Write-Host ""

# 4) Log / tmp files (أول 30 فقط لمراجعة سريعة)
Write-Host "-> .log / .tmp files (top 30 by size)..." -ForegroundColor Yellow

$logFiles = Get-ChildItem -Path $Root -Recurse -File -Include "*.log","*.tmp" -ErrorAction SilentlyContinue |
    Where-Object { -not $_.FullName.Contains("node_modules") } |
    Sort-Object Length -Descending |
    Select-Object -First 30

if ($logFiles.Count -eq 0) {
    Write-Host "  No .log/.tmp files found (outside node_modules)." -ForegroundColor Green
} else {
    $logFiles |
        Select-Object FullName, Length |
        Format-Table -AutoSize
}
Write-Host ""

Write-Host "Scan done. Use this output to decide what to delete/move (Master_OpenAPI duplicates, TempProject, logs, etc.)." -ForegroundColor Cyan
