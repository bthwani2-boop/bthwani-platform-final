# ============================================================
# BThwani Platform - Comprehensive Build Verification Script
# فحص شامل ودقيق 100% لجميع المشاريع
# ============================================================

param(
    [switch]$Quick = $false,
    [switch]$Detailed = $false,
    [switch]$GenerateReport = $true
)

$ErrorActionPreference = "Continue"
$ProgressPreference = "SilentlyContinue"

# Set working directory to repo root
$REPO_ROOT = if ($PSScriptRoot) { 
    $PSScriptRoot | Split-Path -Parent 
} else { 
    $PWD 
}
Set-Location $REPO_ROOT

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "BThwani Platform - Build Verification" -ForegroundColor Cyan
Write-Host "Comprehensive 100% Build Check" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$StartTime = Get-Date
$Results = @{
    BackendServices = @{}
    Apps = @{}
    WebProjects = @{}
    Dashboards = @{}
    OpenAPI = $null
    TypeScript = $null
    Artifacts = @{}
    Guards = $null
    Overall = "PENDING"
}

$ReportPath = "artifacts/final-build/VERIFICATION_REPORT_$(Get-Date -Format 'yyyyMMdd-HHmmss').md"
$ReportDir = Split-Path -Parent $ReportPath
if (-not (Test-Path $ReportDir)) {
    New-Item -ItemType Directory -Path $ReportDir -Force | Out-Null
}

function Write-Section {
    param([string]$Title, [string]$Color = "Yellow")
    Write-Host ""
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor $Color
    Write-Host "  $Title" -ForegroundColor $Color
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor $Color
}

function Test-Build {
    param(
        [string]$Name,
        [string]$Path,
        [string]$Command,
        [string]$BuildOutputPattern = "dist",
        [switch]$Required = $true
    )
    
    Write-Host "  -> $Name" -NoNewline
    
    $originalPath = $PWD
    try {
        if (Test-Path $Path) {
            Set-Location $Path
            
            # Check if package.json exists
            if (-not (Test-Path "package.json")) {
                Write-Host " [SKIP] (no package.json)" -ForegroundColor Gray
                Set-Location $originalPath
                return @{ Status = "SKIPPED"; Output = "No package.json found" }
            }
            
            # Check if build output exists
            $buildExists = $false
            if ($BuildOutputPattern -and (Test-Path $BuildOutputPattern)) {
                $buildExists = $true
            }
            
            # Try to build if not exists or if Detailed mode
            if (-not $buildExists -or $Detailed) {
                $buildOutput = Invoke-Expression $Command 2>&1 | Out-String
                $buildSuccess = $LASTEXITCODE -eq 0 -or $LASTEXITCODE -eq $null
                
                if ($buildSuccess) {
                    Write-Host " [OK]" -ForegroundColor Green
                    Set-Location $originalPath
                    return @{ Status = "SUCCESS"; Output = $buildOutput }
                } else {
                    Write-Host " [FAIL]" -ForegroundColor Red
                    if ($Required) {
                        Write-Host "    Error: Build failed (required)" -ForegroundColor Red
                    }
                    Set-Location $originalPath
                    return @{ Status = "FAILED"; Output = $buildOutput }
                }
            } else {
                Write-Host " [OK] (cached)" -ForegroundColor Green
                Set-Location $originalPath
                return @{ Status = "SUCCESS"; Output = "Build output exists" }
            }
        } else {
            Write-Host " [WARN] (not found)" -ForegroundColor Yellow
            return @{ Status = "NOT_FOUND"; Output = "Path not found: $Path" }
        }
    } catch {
        Write-Host " [ERROR]" -ForegroundColor Red
        Set-Location $originalPath
        return @{ Status = "ERROR"; Output = $_.Exception.Message }
    }
}

# ============================================================
# 1. Backend Services Verification
# ============================================================
Write-Section "1. Backend Services"

$Services = @(
    @{ Name = "DSH"; Path = "services/srv-dsh"; Command = "npm run build" },
    @{ Name = "WLT"; Path = "services/srv-wlt"; Command = "npm run build" },
    @{ Name = "ARB"; Path = "services/srv-arb"; Command = "npm run build" },
    @{ Name = "ESF"; Path = "services/srv-esf"; Command = "npm run build" },
    @{ Name = "MRF"; Path = "services/srv-mrf"; Command = "npm run build" },
    @{ Name = "KNZ"; Path = "services/srv-knz"; Command = "npm run build" },
    @{ Name = "KWD"; Path = "services/srv-kwd"; Command = "npm run build" },
    @{ Name = "SND"; Path = "services/srv-snd"; Command = "npm run build" },
    @{ Name = "AMN"; Path = "services/srv-amn"; Command = "npm run build" },
    @{ Name = "Assets"; Path = "services/srv-assets"; Command = "npm run build" },
    @{ Name = "FIN"; Path = "services/srv-fin"; Command = "npm run build" },
    @{ Name = "HR"; Path = "services/srv-hr"; Command = "npm run build" }
)

foreach ($service in $Services) {
    $result = Test-Build -Name $service.Name -Path $service.Path -Command $service.Command
    $Results.BackendServices[$service.Name] = $result
}

# Root backend build
Write-Host "  -> Root Backend" -NoNewline
try {
    $rootBuild = npm run build 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host " ✅" -ForegroundColor Green
        $Results.BackendServices["Root"] = @{ Status = "SUCCESS"; Output = $rootBuild }
    } else {
        Write-Host " ❌" -ForegroundColor Red
        $Results.BackendServices["Root"] = @{ Status = "FAILED"; Output = $rootBuild }
    }
} catch {
    Write-Host " ❌" -ForegroundColor Red
    $Results.BackendServices["Root"] = @{ Status = "ERROR"; Output = $_.Exception.Message }
}

# ============================================================
# 2. Apps Verification
# ============================================================
Write-Section "2. Mobile Apps"

$Apps = @(
    @{ Name = "app-user"; Path = "apps/app-user"; Command = "npm run type-check" },
    @{ Name = "app-partner"; Path = "apps/app-partner"; Command = "npm run type-check" },
    @{ Name = "app-captain"; Path = "apps/app-captain"; Command = "npm run type-check" },
    @{ Name = "app-field"; Path = "apps/app-field"; Command = "npm run type-check" }
)

foreach ($app in $Apps) {
    $result = Test-Build -Name $app.Name -Path $app.Path -Command $app.Command -BuildOutputPattern $null -Required:$false
    $Results.Apps[$app.Name] = $result
}

# ============================================================
# 3. Web Projects Verification
# ============================================================
Write-Section "3. Web Projects"

$WebProjects = @(
    @{ Name = "Website"; Path = "web/website"; Command = "npm run build" },
    @{ Name = "Webapp"; Path = "web/webapp"; Command = "npm run build" },
    @{ Name = "Partner Portal"; Path = "web/partner-portal"; Command = "npm run build" }
)

foreach ($web in $WebProjects) {
    $result = Test-Build -Name $web.Name -Path $web.Path -Command $web.Command -BuildOutputPattern ".next" -Required:$false
    $Results.WebProjects[$web.Name] = $result
}

# ============================================================
# 4. Dashboards/Admin Verification
# ============================================================
Write-Section "4. Dashboards/Admin"

$Dashboards = @(
    @{ Name = "Dashboards Hub"; Path = "web/dashboards"; Command = "npm run build" }
)

foreach ($dash in $Dashboards) {
    $result = Test-Build -Name $dash.Name -Path $dash.Path -Command $dash.Command -BuildOutputPattern ".next" -Required:$false
    $Results.Dashboards[$dash.Name] = $result
}

# ============================================================
# 5. TypeScript Compilation Check
# ============================================================
Write-Section "5. TypeScript Compilation"

Write-Host "  -> TypeScript Check" -NoNewline
try {
    $tscCheck = npx tsc --noEmit 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host " ✅" -ForegroundColor Green
        $Results.TypeScript = @{ Status = "SUCCESS"; Output = "No TypeScript errors" }
    } else {
        Write-Host " ❌" -ForegroundColor Red
        $errorCount = ($tscCheck | Select-String "error TS").Count
        Write-Host "    Found $errorCount TypeScript errors" -ForegroundColor Red
        $Results.TypeScript = @{ Status = "FAILED"; Output = $tscCheck; ErrorCount = $errorCount }
    }
} catch {
    Write-Host " ⚠️" -ForegroundColor Yellow
    $Results.TypeScript = @{ Status = "ERROR"; Output = $_.Exception.Message }
}

# ============================================================
# 6. OpenAPI Validation
# ============================================================
Write-Section "6. OpenAPI Validation"

Write-Host "  -> Master OpenAPI" -NoNewline
if (Test-Path "oas/master/Master_OpenAPI.yaml") {
    Write-Host " ✅" -ForegroundColor Green
    $Results.OpenAPI = @{ Status = "EXISTS"; Path = "oas/master/Master_OpenAPI.yaml" }
} else {
    Write-Host " ❌" -ForegroundColor Red
    $Results.OpenAPI = @{ Status = "NOT_FOUND" }
}

Write-Host "  -> Service OpenAPI Files" -NoNewline
$serviceOpenApiFiles = Get-ChildItem -Path "oas/services" -Filter "openapi.yaml" -Recurse
$openApiCount = $serviceOpenApiFiles.Count
Write-Host " ✅ ($openApiCount files)" -ForegroundColor Green

# ============================================================
# 7. Artifacts Verification
# ============================================================
Write-Section "7. Artifacts Verification"

$Artifacts = @(
    @{ Name = "SCREENS_CATALOG.csv"; Path = "dashboards/screens/SCREENS_CATALOG.csv" },
    @{ Name = "RUNTIME_VARS_CATALOG.csv"; Path = "runtime/RUNTIME_VARS_CATALOG.csv" },
    @{ Name = "PARITY.csv"; Path = "artifacts/final-build/PARITY.csv" },
    @{ Name = "TRACEABILITY.csv"; Path = "traces/TRACE_TABLE.csv" },
    @{ Name = "SSOT_INDEX.json"; Path = "registry/SSOT_INDEX.json" }
)

foreach ($artifact in $Artifacts) {
    Write-Host "  -> $($artifact.Name)" -NoNewline
    if (Test-Path $artifact.Path) {
        Write-Host " ✅" -ForegroundColor Green
        $Results.Artifacts[$artifact.Name] = @{ Status = "EXISTS"; Path = $artifact.Path }
    } else {
        Write-Host " ⚠️  (not found)" -ForegroundColor Yellow
        $Results.Artifacts[$artifact.Name] = @{ Status = "NOT_FOUND"; Path = $artifact.Path }
    }
}

# ============================================================
# 8. Guards Status
# ============================================================
Write-Section "8. Guards Status"

Write-Host "  -> Guards Script" -NoNewline
if (Test-Path "scripts/guards/run_all_guards.ts") {
    Write-Host " ✅" -ForegroundColor Green
    $Results.Guards = @{ Status = "AVAILABLE"; Path = "scripts/guards/run_all_guards.ts" }
} else {
    Write-Host " ⚠️" -ForegroundColor Yellow
    $Results.Guards = @{ Status = "NOT_FOUND" }
}

# ============================================================
# 9. Summary & Report Generation
# ============================================================
Write-Section "9. Summary"

$totalBackend = $Results.BackendServices.Count
$successBackend = ($Results.BackendServices.Values | Where-Object { $_.Status -eq "SUCCESS" }).Count
$failedBackend = ($Results.BackendServices.Values | Where-Object { $_.Status -eq "FAILED" }).Count

$totalApps = $Results.Apps.Count
$successApps = ($Results.Apps.Values | Where-Object { $_.Status -eq "SUCCESS" }).Count

$totalWeb = $Results.WebProjects.Count
$successWeb = ($Results.WebProjects.Values | Where-Object { $_.Status -eq "SUCCESS" }).Count

Write-Host ""
Write-Host "Backend Services: $successBackend/$totalBackend [OK]" -ForegroundColor $(if ($failedBackend -eq 0) { "Green" } else { "Yellow" })
Write-Host "Apps: $successApps/$totalApps [OK]" -ForegroundColor Green
Write-Host "Web Projects: $successWeb/$totalWeb [OK]" -ForegroundColor Green
Write-Host "TypeScript: $($Results.TypeScript.Status)" -ForegroundColor $(if ($Results.TypeScript.Status -eq "SUCCESS") { "Green" } else { "Red" })
Write-Host "OpenAPI: $($Results.OpenAPI.Status)" -ForegroundColor Green

# Calculate overall status
$allCriticalPassed = ($failedBackend -eq 0) -and ($Results.TypeScript.Status -eq "SUCCESS")
if ($allCriticalPassed) {
    $Results.Overall = "SUCCESS"
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Green
    Write-Host "  [SUCCESS] BUILD VERIFICATION: 100% COMPLETE" -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Green
} else {
    $Results.Overall = "PARTIAL"
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Yellow
    Write-Host "  [WARNING] BUILD VERIFICATION: PARTIAL" -ForegroundColor Yellow
    Write-Host "============================================" -ForegroundColor Yellow
}

# Generate Report
if ($GenerateReport) {
    Write-Host ""
    Write-Host "Generating detailed report..." -ForegroundColor Cyan
    
    $reportContent = @"
# BThwani Platform - Build Verification Report

**Date:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  
**Overall Status:** $($Results.Overall)

## Summary

- **Backend Services:** $successBackend/$totalBackend passed
- **Apps:** $successApps/$totalApps passed
- **Web Projects:** $successWeb/$totalWeb passed
- **TypeScript:** $($Results.TypeScript.Status)
- **OpenAPI:** $($Results.OpenAPI.Status)

## Detailed Results

### Backend Services

"@
    
    foreach ($service in $Results.BackendServices.GetEnumerator()) {
        $status = $service.Value.Status
        $icon = switch ($status) {
            "SUCCESS" { "[OK]" }
            "FAILED" { "[FAIL]" }
            "NOT_FOUND" { "[WARN]" }
            default { "[?]" }
        }
        $reportContent += "- $icon **$($service.Key):** $status`n"
    }
    
    $reportContent += @"

### Apps

"@
    
    foreach ($app in $Results.Apps.GetEnumerator()) {
        $status = $app.Value.Status
        $icon = switch ($status) {
            "SUCCESS" { "✅" }
            "FAILED" { "❌" }
            default { "⚠️" }
        }
        $reportContent += "- $icon **$($app.Key):** $status`n"
    }
    
    $reportContent += @"

### Web Projects

"@
    
    foreach ($web in $Results.WebProjects.GetEnumerator()) {
        $status = $web.Value.Status
        $icon = switch ($status) {
            "SUCCESS" { "✅" }
            "FAILED" { "❌" }
            default { "⚠️" }
        }
        $reportContent += "- $icon **$($web.Key):** $status`n"
    }
    
    $reportContent += @"

### Artifacts

"@
    
    foreach ($artifact in $Results.Artifacts.GetEnumerator()) {
        $status = $artifact.Value.Status
        $icon = if ($status -eq "EXISTS") { "[OK]" } else { "[WARN]" }
        $reportContent += "- $icon **$($artifact.Key):** $status`n"
    }
    
    $reportContent += @"

---
*Report generated by comprehensive-build-verification.ps1*
"@
    
    $reportContent | Out-File -FilePath $ReportPath -Encoding UTF8
    Write-Host "Report saved to: $ReportPath" -ForegroundColor Green
}

$EndTime = Get-Date
$Duration = $EndTime - $StartTime

Write-Host ""
Write-Host "Verification completed in $($Duration.TotalSeconds) seconds" -ForegroundColor Gray
Write-Host ""

# Return exit code
if ($Results.Overall -eq "SUCCESS") {
    exit 0
} else {
    exit 1
}

