#!/usr/bin/env pwsh
<#
    run-enhanced-openapi-discovery.ps1
    Enhanced OpenAPI Discovery - Task 1.1.1 & 1.1.2
    
    هذا السكريبت ينفذ:
    - Task 1.1.1: Scan & Index All OpenAPI Files
    - Task 1.1.2: Normalize OpenAPI Operations
#>

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot
)

# اكتشاف جذر الريبو
if (-not $RepoRoot) {
    # Try to find repo root by looking for .git or package.json
    $currentPath = $PSScriptRoot
    while ($currentPath -and $currentPath -ne (Split-Path $currentPath)) {
        $hasGit = Test-Path (Join-Path $currentPath ".git")
        $hasPackageJson = Test-Path (Join-Path $currentPath "package.json")
        if ($hasGit -or $hasPackageJson) {
            $RepoRoot = $currentPath
            break
        }
        $currentPath = Split-Path $currentPath
    }
    
    # Fallback: use script path calculation
    if (-not $RepoRoot) {
        $ScriptPath = $PSScriptRoot
        $RepoRoot = (Resolve-Path (Join-Path $ScriptPath ".." ".." "..")).Path
    }
}

Set-Location $RepoRoot

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " Enhanced OpenAPI Discovery" -ForegroundColor Cyan
Write-Host " Task 1.1.1 & 1.1.2" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Repo Root: $RepoRoot" -ForegroundColor White
Write-Host ""

# تحميل السكريبت
$scriptPath = Join-Path $PSScriptRoot "analysis" "openapi-discovery-enhanced.ps1"
if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

. $scriptPath

# تنفيذ الاكتشاف
try {
    $result = Invoke-EnhancedOpenAPIDiscovery -RepoRoot $RepoRoot
    
    if ($result.validationPassed) {
        Write-Host ""
        Write-Host "==================================================" -ForegroundColor Green
        Write-Host " ✅ Enhanced OpenAPI Discovery Completed" -ForegroundColor Green
        Write-Host "==================================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Reports:" -ForegroundColor Yellow
        Write-Host "  - openapi-discovery.json" -ForegroundColor White
        Write-Host "  - openapi-normalized.json" -ForegroundColor White
        Write-Host ""
        exit 0
    } else {
        Write-Host ""
        Write-Host "==================================================" -ForegroundColor Yellow
        Write-Host " ⚠️  Discovery Completed with Warnings" -ForegroundColor Yellow
        Write-Host "==================================================" -ForegroundColor Yellow
        Write-Host ""
        exit 0
    }
} catch {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host " ❌ Discovery Failed" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    exit 1
}
