# ======================================================
# Manual Verification Script for Batch 1.2
# ======================================================
# فحص يدوي شامل للتأكد من اكتشاف جميع controllers
# ======================================================

function Invoke-ManualVerifyBatch12 {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot
    )
    
    Write-Host "=== Manual Verification: Batch 1.2 ===" -ForegroundColor Cyan
    Write-Host "فحص يدوي شامل للتأكد من اكتشاف جميع controllers" -ForegroundColor Yellow
    Write-Host ""
    
    $results = @{
        timestamp = (Get-Date).ToString("o")
        servicesControllers = @()
        srcControllers = @()
        discoveredControllers = @()
        missingControllers = @()
        issues = @()
    }
    
    # ======================================================
    # Step 1: Manual Scan - services/
    # ======================================================
    Write-Host "[Step 1] Scanning services/ for controllers..." -ForegroundColor Cyan
    
    $servicesPatterns = @(
        (Join-Path $RepoRoot "services" "*" "interfaces" "controllers" "*.controller.ts"),
        (Join-Path $RepoRoot "services" "*" "src" "*" "*.controller.ts"),
        (Join-Path $RepoRoot "services" "*" "src" "*" "controllers" "*.ts")
    )
    
    $servicesControllers = @()
    foreach ($pattern in $servicesPatterns) {
        $found = Get-ChildItem -Path $pattern -Recurse -ErrorAction SilentlyContinue | Where-Object {
            $_.FullName -notmatch '\.spec\.ts$' -and 
            $_.FullName -notmatch '\.test\.ts$' -and 
            $_.FullName -notmatch '__tests__' -and 
            $_.FullName -notmatch 'node_modules' -and 
            $_.FullName -notmatch 'dist'
        }
        $servicesControllers += $found
    }
    
    # Also search for @Controller decorator in services/
    $allServicesTs = Get-ChildItem -Path (Join-Path $RepoRoot "services") -Filter "*.ts" -Recurse -ErrorAction SilentlyContinue | Where-Object {
        $_.FullName -notmatch '\.spec\.ts$' -and 
        $_.FullName -notmatch '\.test\.ts$' -and 
        $_.FullName -notmatch '__tests__' -and 
        $_.FullName -notmatch 'node_modules' -and 
        $_.FullName -notmatch 'dist'
    }
    
    foreach ($tsFile in $allServicesTs) {
        try {
            $content = Get-Content $tsFile.FullName -Raw -ErrorAction SilentlyContinue
            if ($content -and $content -match '@Controller\s*\(') {
                if ($servicesControllers -notcontains $tsFile) {
                    $servicesControllers += $tsFile
                }
            }
        } catch {
            # Ignore errors
        }
    }
    
    $servicesControllers = $servicesControllers | Select-Object -Unique
    $results.servicesControllers = $servicesControllers | ForEach-Object {
        $relative = $_.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
        [PSCustomObject]@{
            filePath = $relative
            fullPath = $_.FullName
            fileName = $_.Name
        }
    }
    
    Write-Host "  ✅ Found $($servicesControllers.Count) controllers in services/" -ForegroundColor Green
    
    # ======================================================
    # Step 2: Manual Scan - src/ (Central Modules)
    # ======================================================
    Write-Host "`n[Step 2] Scanning src/ for controllers..." -ForegroundColor Cyan
    
    $srcPatterns = @(
        (Join-Path $RepoRoot "src" "modules" "*" "controllers" "*.controller.ts"),
        (Join-Path $RepoRoot "src" "modules" "*" "*" "*.controller.ts"),
        (Join-Path $RepoRoot "src" "core" "*" "*.controller.ts"),
        (Join-Path $RepoRoot "src" "shared" "*" "*.controller.ts"),
        (Join-Path $RepoRoot "src" "config" "*" "*.controller.ts")
    )
    
    $srcControllers = @()
    foreach ($pattern in $srcPatterns) {
        $found = Get-ChildItem -Path $pattern -Recurse -ErrorAction SilentlyContinue | Where-Object {
            $_.FullName -notmatch '\.spec\.ts$' -and 
            $_.FullName -notmatch '\.test\.ts$' -and 
            $_.FullName -notmatch '__tests__' -and 
            $_.FullName -notmatch 'node_modules' -and 
            $_.FullName -notmatch 'dist'
        }
        $srcControllers += $found
    }
    
    # Also search for @Controller decorator in src/
    $allSrcTs = Get-ChildItem -Path (Join-Path $RepoRoot "src") -Filter "*.ts" -Recurse -ErrorAction SilentlyContinue | Where-Object {
        $_.FullName -notmatch '\.spec\.ts$' -and 
        $_.FullName -notmatch '\.test\.ts$' -and 
        $_.FullName -notmatch '__tests__' -and 
        $_.FullName -notmatch 'node_modules' -and 
        $_.FullName -notmatch 'dist'
    }
    
    foreach ($tsFile in $allSrcTs) {
        try {
            $content = Get-Content $tsFile.FullName -Raw -ErrorAction SilentlyContinue
            if ($content -and $content -match '@Controller\s*\(') {
                if ($srcControllers -notcontains $tsFile) {
                    $srcControllers += $tsFile
                }
            }
        } catch {
            # Ignore errors
        }
    }
    
    $srcControllers = $srcControllers | Select-Object -Unique
    $results.srcControllers = $srcControllers | ForEach-Object {
        $relative = $_.FullName.Replace($RepoRoot, '').TrimStart('\', '/').Replace('\', '/')
        [PSCustomObject]@{
            filePath = $relative
            fullPath = $_.FullName
            fileName = $_.Name
        }
    }
    
    Write-Host "  ✅ Found $($srcControllers.Count) controllers in src/" -ForegroundColor Green
    
    # ======================================================
    # Step 3: Load Discovery Report
    # ======================================================
    Write-Host "`n[Step 3] Loading discovery report..." -ForegroundColor Cyan
    
    $reportPath = Join-Path $RepoRoot "registry" "orchestrator" "reports" "backend-controllers-discovery.json"
    $discoveredControllers = @()
    
    if (Test-Path $reportPath) {
        try {
            $reportData = Get-Content $reportPath -Raw | ConvertFrom-Json
            $discoveredControllers = $reportData.controllers | ForEach-Object {
                [PSCustomObject]@{
                    filePath = $_.filePath.Replace('\', '/')
                    fileName = $_.fileName
                    serviceCode = $_.serviceCode
                }
            }
            Write-Host "  ✅ Loaded $($discoveredControllers.Count) controllers from report" -ForegroundColor Green
        } catch {
            Write-Host "  ⚠️  Error loading report: $_" -ForegroundColor Yellow
            $results.issues += "Error loading discovery report: $_"
        }
    } else {
        Write-Host "  ⚠️  Discovery report not found: $reportPath" -ForegroundColor Yellow
        $results.issues += "Discovery report not found"
    }
    
    $results.discoveredControllers = $discoveredControllers
    
    # ======================================================
    # Step 4: Compare - Find Missing Controllers
    # ======================================================
    Write-Host "`n[Step 4] Comparing manual scan with discovery report..." -ForegroundColor Cyan
    
    $allManualControllers = @()
    $results.servicesControllers | ForEach-Object { $allManualControllers += $_.filePath }
    $results.srcControllers | ForEach-Object { $allManualControllers += $_.filePath }
    
    $discoveredPaths = @{}
    $discoveredControllers | ForEach-Object {
        $normalized = $_.filePath.Replace('\', '/').ToLower()
        $discoveredPaths[$normalized] = $true
    }
    
    $missingControllers = @()
    foreach ($manualPath in $allManualControllers) {
        $normalized = $manualPath.Replace('\', '/').ToLower()
        if (-not $discoveredPaths.ContainsKey($normalized)) {
            $missingControllers += [PSCustomObject]@{
                filePath = $manualPath
                source = if ($manualPath -match '^services/') { "services" } else { "src" }
            }
        }
    }
    
    $results.missingControllers = $missingControllers
    
    # ======================================================
    # Step 5: Summary
    # ======================================================
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  Manual Scan (services/): $($results.servicesControllers.Count)" -ForegroundColor White
    Write-Host "  Manual Scan (src/): $($results.srcControllers.Count)" -ForegroundColor White
    Write-Host "  Total Manual: $($results.servicesControllers.Count + $results.srcControllers.Count)" -ForegroundColor White
    Write-Host "  Discovered in Report: $($discoveredControllers.Count)" -ForegroundColor White
    Write-Host "  Missing: $($missingControllers.Count)" -ForegroundColor $(if ($missingControllers.Count -eq 0) { "Green" } else { "Red" })
    
    if ($missingControllers.Count -gt 0) {
        Write-Host "`n⚠️  Missing Controllers:" -ForegroundColor Yellow
        $missingControllers | ForEach-Object {
            Write-Host "   - $($_.filePath) ($($_.source))" -ForegroundColor Gray
        }
        $results.issues += "Found $($missingControllers.Count) controllers not in discovery report"
    } else {
        Write-Host "`n✅ All controllers are discovered!" -ForegroundColor Green
    }
    
    # ======================================================
    # Step 6: Save Verification Report
    # ======================================================
    $verificationReportPath = Join-Path $RepoRoot "registry" "orchestrator" "reports" "batch1.2-manual-verification.json"
    $results | ConvertTo-Json -Depth 10 | Out-File $verificationReportPath -Encoding UTF8
    
    Write-Host "`n✅ Verification report saved to: $verificationReportPath" -ForegroundColor Green
    
    return $results
}
