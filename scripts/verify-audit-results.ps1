# ============================================
# BThwani Platform - Audit Results Verification Script
# ============================================
# سكربت التحقق من نتائج الفحص العميق وتحديث ملفات الجرد
# ============================================

param(
    [switch]$UpdateInventory,
    [switch]$ShowDetails,
    [switch]$GenerateReport,
    [switch]$Help
)

$ErrorActionPreference = "Continue"
$RepoRoot = Get-Location | Select-Object -ExpandProperty Path

if ($Help) {
    Write-Host @"
BThwani Platform - Audit Results Verification

الاستخدام:
  .\verify-audit-results.ps1                    # التحقق فقط
  .\verify-audit-results.ps1 -UpdateInventory  # التحقق + تحديث الجرد
  .\verify-audit-results.ps1 -ShowDetails      # عرض تفاصيل إضافية
  .\verify-audit-results.ps1 -GenerateReport   # إنشاء تقرير التحقق
  .\verify-audit-results.ps1 -Help             # عرض هذه المساعدة

الخيارات:
  -UpdateInventory    تحديث ملفات الجرد بعد التحقق
  -ShowDetails        عرض تفاصيل إضافية
  -GenerateReport     إنشاء تقرير التحقق
  -Help               عرض هذه المساعدة

"@
    exit 0
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "BThwani Platform - Audit Results Verification" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Repository: $RepoRoot" -ForegroundColor Green
Write-Host ""

# ============================================
# Paths
# ============================================

$AuditResultsPath = Join-Path $RepoRoot "registry\orchestrator\reports\deep-audit-comprehensive.json"
$AuditSummaryPath = Join-Path $RepoRoot "registry\orchestrator\reports\deep-audit-summary.md"
$AuditCertPath = Join-Path $RepoRoot "registry\orchestrator\reports\DEEP_AUDIT_COMPLETE_CERTIFICATION.md"
$InventoryJsonPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.json"
$InventoryTxtPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.txt"
$VerificationReportPath = Join-Path $RepoRoot "registry\orchestrator\reports\AUDIT_VERIFICATION_REPORT.md"

# ============================================
# Verification Results
# ============================================

$VerificationResults = @{
    timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ"
    repository = $RepoRoot
    checks = @{}
    status = "unknown"
    files = @{}
    statistics = @{}
    issues = @()
    recommendations = @()
}

# ============================================
# Check 1: Audit Results Files
# ============================================

Write-Host "[CHECK 1] التحقق من ملفات نتائج الفحص..." -ForegroundColor Yellow
Write-Host "         Verifying audit results files..." -ForegroundColor Gray

$auditFilesOk = $true

# Check comprehensive JSON
if (Test-Path $AuditResultsPath) {
    $fileInfo = Get-Item $AuditResultsPath
    $sizeKB = [math]::Round($fileInfo.Length / 1KB, 2)
    $sizeMB = [math]::Round($fileInfo.Length / 1MB, 2)
    
    Write-Host "  ✓ deep-audit-comprehensive.json exists ($sizeMB MB)" -ForegroundColor Green
    
    try {
        $content = Get-Content $AuditResultsPath -Raw | ConvertFrom-Json
        $VerificationResults.files.auditJson = @{
            exists = $true
            size = $fileInfo.Length
            sizeKB = $sizeKB
            sizeMB = $sizeMB
            operations = $content.statistics.openapi.operations
            endpoints = $content.statistics.backend.endpoints
            frontendCalls = $content.statistics.frontend.calls
        }
        
        if ($ShowDetails) {
            Write-Host "    - Operations: $($content.statistics.openapi.operations)" -ForegroundColor Gray
            Write-Host "    - Endpoints: $($content.statistics.backend.endpoints)" -ForegroundColor Gray
            Write-Host "    - Frontend Calls: $($content.statistics.frontend.calls)" -ForegroundColor Gray
        }
    } catch {
        Write-Host "  ⚠️  Error reading audit JSON: $_" -ForegroundColor Yellow
        $auditFilesOk = $false
        $VerificationResults.issues += "Error reading audit JSON: $_"
    }
} else {
    Write-Host "  ✗ deep-audit-comprehensive.json NOT FOUND" -ForegroundColor Red
    $auditFilesOk = $false
    $VerificationResults.issues += "deep-audit-comprehensive.json not found"
}

# Check summary MD
if (Test-Path $AuditSummaryPath) {
    Write-Host "  ✓ deep-audit-summary.md exists" -ForegroundColor Green
    $VerificationResults.files.auditSummary = @{ exists = $true }
} else {
    Write-Host "  ✗ deep-audit-summary.md NOT FOUND" -ForegroundColor Red
    $auditFilesOk = $false
    $VerificationResults.issues += "deep-audit-summary.md not found"
}

# Check certificate
if (Test-Path $AuditCertPath) {
    Write-Host "  ✓ DEEP_AUDIT_COMPLETE_CERTIFICATION.md exists" -ForegroundColor Green
    $VerificationResults.files.auditCert = @{ exists = $true }
} else {
    Write-Host "  ⚠️  DEEP_AUDIT_COMPLETE_CERTIFICATION.md not found (optional)" -ForegroundColor Yellow
}

$VerificationResults.checks.auditFiles = $auditFilesOk
Write-Host ""

# ============================================
# Check 2: Inventory Files
# ============================================

Write-Host "[CHECK 2] التحقق من ملفات الجرد..." -ForegroundColor Yellow
Write-Host "         Verifying inventory files..." -ForegroundColor Gray

$inventoryFilesOk = $true

# Check JSON inventory
if (Test-Path $InventoryJsonPath) {
    $fileInfo = Get-Item $InventoryJsonPath
    $sizeKB = [math]::Round($fileInfo.Length / 1KB, 2)
    $sizeMB = [math]::Round($fileInfo.Length / 1MB, 2)
    
    Write-Host "  ✓ FILE_INVENTORY_COMPLETE.json exists ($sizeMB MB)" -ForegroundColor Green
    
    try {
        $content = Get-Content $InventoryJsonPath -Raw | ConvertFrom-Json
        $totalFiles = $content.statistics.totalFiles
        $totalSizeMB = [math]::Round($content.statistics.totalSizeMB, 2)
        
        Write-Host "    - Total Files: $totalFiles" -ForegroundColor Gray
        Write-Host "    - Total Size: $totalSizeMB MB" -ForegroundColor Gray
        
        $VerificationResults.files.inventoryJson = @{
            exists = $true
            size = $fileInfo.Length
            sizeKB = $sizeKB
            sizeMB = $sizeMB
            totalFiles = $totalFiles
            totalSizeMB = $totalSizeMB
        }
        
        $VerificationResults.statistics.totalFiles = $totalFiles
        $VerificationResults.statistics.totalSizeMB = $totalSizeMB
    } catch {
        Write-Host "  ⚠️  Error reading inventory JSON: $_" -ForegroundColor Yellow
        $inventoryFilesOk = $false
        $VerificationResults.issues += "Error reading inventory JSON: $_"
    }
} else {
    Write-Host "  ✗ FILE_INVENTORY_COMPLETE.json NOT FOUND" -ForegroundColor Red
    $inventoryFilesOk = $false
    $VerificationResults.issues += "FILE_INVENTORY_COMPLETE.json not found"
}

# Check TXT inventory
if (Test-Path $InventoryTxtPath) {
    $fileInfo = Get-Item $InventoryTxtPath
    $lineCount = (Get-Content $InventoryTxtPath | Measure-Object -Line).Lines
    $sizeKB = [math]::Round($fileInfo.Length / 1KB, 2)
    
    Write-Host "  ✓ FILE_INVENTORY_COMPLETE.txt exists ($sizeKB KB, $lineCount lines)" -ForegroundColor Green
    
    $VerificationResults.files.inventoryTxt = @{
        exists = $true
        size = $fileInfo.Length
        sizeKB = $sizeKB
        lineCount = $lineCount
    }
} else {
    Write-Host "  ✗ FILE_INVENTORY_COMPLETE.txt NOT FOUND" -ForegroundColor Red
    $inventoryFilesOk = $false
    $VerificationResults.issues += "FILE_INVENTORY_COMPLETE.txt not found"
}

$VerificationResults.checks.inventoryFiles = $inventoryFilesOk
Write-Host ""

# ============================================
# Check 3: Data Consistency
# ============================================

Write-Host "[CHECK 3] التحقق من اتساق البيانات..." -ForegroundColor Yellow
Write-Host "         Verifying data consistency..." -ForegroundColor Gray

$consistencyOk = $true

if ((Test-Path $AuditResultsPath) -and (Test-Path $InventoryJsonPath)) {
    try {
        $auditData = Get-Content $AuditResultsPath -Raw | ConvertFrom-Json
        $inventoryData = Get-Content $InventoryJsonPath -Raw | ConvertFrom-Json
        
        # Check if statistics match
        $auditOpenAPIFiles = $auditData.statistics.openapi.files
        $auditBackendControllers = $auditData.statistics.backend.controllers
        $auditFrontendCalls = $auditData.statistics.frontend.calls
        
        Write-Host "  ✓ Audit Statistics:" -ForegroundColor Green
        Write-Host "    - OpenAPI Files: $auditOpenAPIFiles" -ForegroundColor Gray
        Write-Host "    - Backend Controllers: $auditBackendControllers" -ForegroundColor Gray
        Write-Host "    - Frontend API Calls: $auditFrontendCalls" -ForegroundColor Gray
        Write-Host "    - Total Files (Inventory): $($inventoryData.statistics.totalFiles)" -ForegroundColor Gray
        
        $VerificationResults.statistics.audit = @{
            openapiFiles = $auditOpenAPIFiles
            backendControllers = $auditBackendControllers
            frontendCalls = $auditFrontendCalls
        }
        
        # Check for gaps
        if ($auditData.phase3.gaps) {
            $gaps = $auditData.phase3.gaps
            $backendGaps = $gaps.openapi.inBackendNotInOpenAPI.Count
            $frontendGaps = $gaps.openapi.inFrontendNotInOpenAPI.Count
            
            Write-Host "  ⚠️  Gaps Found:" -ForegroundColor Yellow
            Write-Host "    - Backend endpoints not in OpenAPI: $backendGaps" -ForegroundColor Gray
            Write-Host "    - Frontend calls not in OpenAPI: $frontendGaps" -ForegroundColor Gray
            
            if ($backendGaps -gt 0 -or $frontendGaps -gt 0) {
                $VerificationResults.recommendations += "Review and fix gaps between OpenAPI, Backend, and Frontend"
            }
        }
        
        # Check for duplications
        if ($auditData.phase3.duplications) {
            $dups = $auditData.phase3.duplications
            $dupOperationIds = $dups.operationIds.Count
            $dupPaths = $dups.paths.Count
            
            Write-Host "  ⚠️  Duplications Found:" -ForegroundColor Yellow
            Write-Host "    - Duplicate operationIds: $dupOperationIds" -ForegroundColor Gray
            Write-Host "    - Duplicate paths: $dupPaths" -ForegroundColor Gray
            
            if ($dupOperationIds -gt 0 -or $dupPaths -gt 0) {
                $VerificationResults.recommendations += "Review and resolve duplicate operationIds and paths"
            }
        }
        
    } catch {
        Write-Host "  ⚠️  Error checking consistency: $_" -ForegroundColor Yellow
        $consistencyOk = $false
        $VerificationResults.issues += "Error checking consistency: $_"
    }
} else {
    Write-Host "  ⚠️  Cannot check consistency (missing files)" -ForegroundColor Yellow
    $consistencyOk = $false
}

$VerificationResults.checks.consistency = $consistencyOk
Write-Host ""

# ============================================
# Check 4: File Timestamps
# ============================================

Write-Host "[CHECK 4] التحقق من تواريخ الملفات..." -ForegroundColor Yellow
Write-Host "         Verifying file timestamps..." -ForegroundColor Gray

$timestampsOk = $true
$files = @(
    @{ Name = "Audit Results"; Path = $AuditResultsPath },
    @{ Name = "Audit Summary"; Path = $AuditSummaryPath },
    @{ Name = "Inventory JSON"; Path = $InventoryJsonPath },
    @{ Name = "Inventory TXT"; Path = $InventoryTxtPath }
)

foreach ($file in $files) {
    if (Test-Path $file.Path) {
        $fileInfo = Get-Item $file.Path
        $lastModified = $fileInfo.LastWriteTime
        $age = (Get-Date) - $lastModified
        
        if ($age.TotalHours -lt 24) {
            Write-Host "  ✓ $($file.Name): Modified $([math]::Round($age.TotalHours, 1)) hours ago" -ForegroundColor Green
        } elseif ($age.TotalDays -lt 7) {
            Write-Host "  ⚠️  $($file.Name): Modified $([math]::Round($age.TotalDays, 1)) days ago" -ForegroundColor Yellow
            $VerificationResults.recommendations += "$($file.Name) is older than 24 hours - consider updating"
        } else {
            Write-Host "  ⚠️  $($file.Name): Modified $([math]::Round($age.TotalDays, 1)) days ago (OLD)" -ForegroundColor Yellow
            $timestampsOk = $false
            $VerificationResults.recommendations += "$($file.Name) is very old - should be updated"
        }
    }
}

$VerificationResults.checks.timestamps = $timestampsOk
Write-Host ""

# ============================================
# Update Inventory if Requested
# ============================================

if ($UpdateInventory) {
    Write-Host "[UPDATE] تحديث ملفات الجرد..." -ForegroundColor Yellow
    Write-Host "        Updating inventory files..." -ForegroundColor Gray
    
    $InventoryScript = Join-Path $RepoRoot "scripts\generate-complete-file-inventory.ps1"
    if (Test-Path $InventoryScript) {
        try {
            & pwsh -ExecutionPolicy Bypass -File $InventoryScript
            if ($LASTEXITCODE -eq 0) {
                Write-Host "  ✓ تم تحديث الجرد بنجاح" -ForegroundColor Green
                $VerificationResults.checks.inventoryUpdated = $true
            } else {
                Write-Host "  ⚠️  تحديث الجرد انتهى برمز خروج: $LASTEXITCODE" -ForegroundColor Yellow
                $VerificationResults.checks.inventoryUpdated = $false
            }
        } catch {
            Write-Host "  ✗ فشل تحديث الجرد: $_" -ForegroundColor Red
            $VerificationResults.checks.inventoryUpdated = $false
            $VerificationResults.issues += "Failed to update inventory: $_"
        }
    } else {
        Write-Host "  ✗ لم يتم العثور على سكربت الجرد: $InventoryScript" -ForegroundColor Red
        $VerificationResults.issues += "Inventory script not found"
    }
    Write-Host ""
}

# ============================================
# Final Status
# ============================================

$allChecksPassed = $VerificationResults.checks.auditFiles -and 
                   $VerificationResults.checks.inventoryFiles -and 
                   $VerificationResults.checks.consistency -and 
                   $VerificationResults.checks.timestamps

if ($allChecksPassed) {
    $VerificationResults.status = "passed"
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "✓ جميع الفحوصات نجحت!" -ForegroundColor Green
    Write-Host "✓ All checks passed!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
} else {
    $VerificationResults.status = "failed"
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "⚠️  بعض الفحوصات فشلت" -ForegroundColor Yellow
    Write-Host "⚠️  Some checks failed" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Cyan
    
    if ($VerificationResults.issues.Count -gt 0) {
        Write-Host "`nIssues Found:" -ForegroundColor Yellow
        foreach ($issue in $VerificationResults.issues) {
            Write-Host "  - $issue" -ForegroundColor Gray
        }
    }
}

# ============================================
# Generate Report if Requested
# ============================================

if ($GenerateReport) {
    Write-Host "`n[REPORT] إنشاء تقرير التحقق..." -ForegroundColor Yellow
    
    $report = @"
# Audit Results Verification Report
Generated: $($VerificationResults.timestamp)

## Status
**Overall Status**: $($VerificationResults.status.ToUpper())

## Checks Performed

### 1. Audit Files
- **Status**: $(if ($VerificationResults.checks.auditFiles) { "✓ PASSED" } else { "✗ FAILED" })
- deep-audit-comprehensive.json: $(if ($VerificationResults.files.auditJson.exists) { "✓ EXISTS" } else { "✗ NOT FOUND" })
- deep-audit-summary.md: $(if ($VerificationResults.files.auditSummary.exists) { "✓ EXISTS" } else { "✗ NOT FOUND" })
- DEEP_AUDIT_COMPLETE_CERTIFICATION.md: $(if ($VerificationResults.files.auditCert.exists) { "✓ EXISTS" } else { "⚠️  NOT FOUND (optional)" })

### 2. Inventory Files
- **Status**: $(if ($VerificationResults.checks.inventoryFiles) { "✓ PASSED" } else { "✗ FAILED" })
- FILE_INVENTORY_COMPLETE.json: $(if ($VerificationResults.files.inventoryJson.exists) { "✓ EXISTS ($($VerificationResults.files.inventoryJson.totalFiles) files)" } else { "✗ NOT FOUND" })
- FILE_INVENTORY_COMPLETE.txt: $(if ($VerificationResults.files.inventoryTxt.exists) { "✓ EXISTS ($($VerificationResults.files.inventoryTxt.lineCount) lines)" } else { "✗ NOT FOUND" })

### 3. Data Consistency
- **Status**: $(if ($VerificationResults.checks.consistency) { "✓ PASSED" } else { "✗ FAILED" })

### 4. File Timestamps
- **Status**: $(if ($VerificationResults.checks.timestamps) { "✓ PASSED" } else { "⚠️  WARNING" })

## Statistics
- Total Files: $($VerificationResults.statistics.totalFiles)
- Total Size: $($VerificationResults.statistics.totalSizeMB) MB
- OpenAPI Files: $($VerificationResults.statistics.audit.openapiFiles)
- Backend Controllers: $($VerificationResults.statistics.audit.backendControllers)
- Frontend API Calls: $($VerificationResults.statistics.audit.frontendCalls)

## Issues
$(if ($VerificationResults.issues.Count -gt 0) {
    $VerificationResults.issues | ForEach-Object { "- $_" }
} else {
    "- None"
})

## Recommendations
$(if ($VerificationResults.recommendations.Count -gt 0) {
    $VerificationResults.recommendations | ForEach-Object { "- $_" }
} else {
    "- None - All systems operational"
})

---
**Generated by**: verify-audit-results.ps1
**Repository**: $RepoRoot
"@
    
    $report | Out-File -FilePath $VerificationReportPath -Encoding UTF8
    Write-Host "  ✓ Report saved to: $VerificationReportPath" -ForegroundColor Green
}

Write-Host ""
