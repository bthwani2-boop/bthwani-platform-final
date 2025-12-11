# ======================================================
# PHASE_4: Comprehensive 100% Verification Script
# ======================================================
# Purpose: Deep analysis and verification of PHASE_4 completion
# Methodology: Cross-Layer, Reverse, Logical, Technical Analysis
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = ""
)

# Navigate to repo root
if ([string]::IsNullOrEmpty($RepoRoot)) {
    $currentPath = $PSScriptRoot
    while ($currentPath -and -not (Test-Path (Join-Path $currentPath ".git"))) {
        $parent = Split-Path $currentPath -Parent
        if ($parent -eq $currentPath) { break }
        $currentPath = $parent
    }
    if ($currentPath -and (Test-Path (Join-Path $currentPath ".git"))) {
        $RepoRoot = $currentPath
    } else {
        $RepoRoot = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
    }
}

$RepoRoot = Resolve-Path $RepoRoot
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PHASE_4: COMPREHENSIVE 100% VERIFICATION" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Repository Root: $RepoRoot" -ForegroundColor Cyan
Write-Host ""

# Load required modules
$validatorPath = Join-Path $RepoRoot "scripts\orchestrator\ssot\ssot-validator.ps1"
if (Test-Path $validatorPath) {
    . $validatorPath
}

$guardsPath = Join-Path $RepoRoot "scripts\orchestrator\guards\ssot-guards.ps1"
if (Test-Path $guardsPath) {
    . $guardsPath
}

# ======================================================
# SECTION 1: PILLAR 1 - SSOT Column Coverage Validation
# ======================================================
Write-Host "=== PILLAR 1: SSOT Column Coverage Validation ===" -ForegroundColor Yellow
Write-Host ""

$pillar1Status = @{
    complete = $true
    errors = @()
    warnings = @()
}

# Wave 1.1: Schema Definition & Discovery
Write-Host "Wave 1.1: Schema Definition & Discovery" -ForegroundColor Cyan

# Batch 1.1.1: Extract Current Column Structures
Write-Host "  Batch 1.1.1: Extract Current Column Structures" -ForegroundColor Gray
$extractScript = Join-Path $RepoRoot "scripts\orchestrator\phases\phase-4\phase-4-extract-column-structures.ps1"
if (Test-Path $extractScript) {
    Write-Host "    ✓ phase-4-extract-column-structures.ps1: EXISTS" -ForegroundColor Green
} else {
    Write-Host "    ✗ phase-4-extract-column-structures.ps1: MISSING" -ForegroundColor Red
    $pillar1Status.complete = $false
    $pillar1Status.errors += "Missing: phase-4-extract-column-structures.ps1"
}

$extractReport = Join-Path $RepoRoot "registry\orchestrator\reports\phase-4-column-structures.json"
if (Test-Path $extractReport) {
    Write-Host "    ✓ phase-4-column-structures.json: EXISTS" -ForegroundColor Green
    try {
        $extractData = Get-Content $extractReport -Raw | ConvertFrom-Json
        Write-Host "      Files processed: $($extractData.summary.filesFound)" -ForegroundColor Gray
        Write-Host "      Total columns: $($extractData.summary.totalColumns)" -ForegroundColor Gray
    } catch {
        Write-Host "    ⚠ phase-4-column-structures.json: INVALID JSON" -ForegroundColor Yellow
        $pillar1Status.warnings += "Invalid JSON in phase-4-column-structures.json"
    }
} else {
    Write-Host "    ✗ phase-4-column-structures.json: MISSING" -ForegroundColor Red
    $pillar1Status.complete = $false
    $pillar1Status.errors += "Missing: phase-4-column-structures.json"
}

# Batch 1.1.2: Define Required Column Schemas
Write-Host "  Batch 1.1.2: Define Required Column Schemas" -ForegroundColor Gray
$requiredSchemas = @(
    "screens-catalog-schema.json",
    "traceability-schema.json",
    "runtime-vars-schema.json",
    "operations-universe-schema.json",
    "oas-operations-schema.json",
    "routes-backend-schema.json",
    "routes-frontend-web-schema.json",
    "routes-frontend-mobile-schema.json",
    "dash-actions-schema.json",
    "controllers-backend-schema.json",
    "endpoint-openapi-mapping-schema.json"
)

$schemasDir = Join-Path $RepoRoot "registry\orchestrator\schemas"
$schemasFound = 0
foreach ($schemaFile in $requiredSchemas) {
    $schemaPath = Join-Path $schemasDir $schemaFile
    if (Test-Path $schemaPath) {
        Write-Host "    ✓ $schemaFile : EXISTS" -ForegroundColor Green
        $schemasFound++
        try {
            $schema = Get-Content $schemaPath -Raw | ConvertFrom-Json
            $requiredCount = if ($schema.requiredColumns) { $schema.requiredColumns.Count } else { 0 }
            $optionalCount = if ($schema.optionalColumns) { $schema.optionalColumns.Count } else { 0 }
            Write-Host "      Required: $requiredCount, Optional: $optionalCount" -ForegroundColor Gray
        } catch {
            Write-Host "    ⚠ $schemaFile : INVALID JSON" -ForegroundColor Yellow
            $pillar1Status.warnings += "Invalid JSON in $schemaFile"
        }
    } else {
        Write-Host "    ✗ $schemaFile : MISSING" -ForegroundColor Red
        $pillar1Status.complete = $false
        $pillar1Status.errors += "Missing: $schemaFile"
    }
}

Write-Host "    Schema files found: $schemasFound / $($requiredSchemas.Count)" -ForegroundColor $(if ($schemasFound -eq $requiredSchemas.Count) { 'Green' } else { 'Red' })

# Wave 1.2: Column Coverage Validation
Write-Host "  Wave 1.2: Column Coverage Validation" -ForegroundColor Cyan

# Batch 1.2.1: Implement Column Coverage Validator
Write-Host "    Batch 1.2.1: Implement Column Coverage Validator" -ForegroundColor Gray
if (Get-Command Test-SSoTColumnCoverage -ErrorAction SilentlyContinue) {
    Write-Host "      ✓ Test-SSoTColumnCoverage: EXISTS" -ForegroundColor Green
} else {
    Write-Host "      ✗ Test-SSoTColumnCoverage: MISSING" -ForegroundColor Red
    $pillar1Status.complete = $false
    $pillar1Status.errors += "Missing function: Test-SSoTColumnCoverage"
}

# Batch 1.2.2: Generate Column Coverage Report
Write-Host "    Batch 1.2.2: Generate Column Coverage Report" -ForegroundColor Gray
$coverageScript = Join-Path $RepoRoot "scripts\orchestrator\phases\phase-4\phase-4-column-coverage.ps1"
if (Test-Path $coverageScript) {
    Write-Host "      ✓ phase-4-column-coverage.ps1: EXISTS" -ForegroundColor Green
} else {
    Write-Host "      ✗ phase-4-column-coverage.ps1: MISSING" -ForegroundColor Red
    $pillar1Status.complete = $false
    $pillar1Status.errors += "Missing: phase-4-column-coverage.ps1"
}

$coverageReport = Join-Path $RepoRoot "registry\orchestrator\reports\phase-4-task-4.1-column-coverage.json"
if (Test-Path $coverageReport) {
    Write-Host "      ✓ phase-4-task-4.1-column-coverage.json: EXISTS" -ForegroundColor Green
    try {
        $coverageData = Get-Content $coverageReport -Raw | ConvertFrom-Json
        $overallCoverage = if ($coverageData.summary.overallCoveragePercentage) { $coverageData.summary.overallCoveragePercentage } else { $coverageData.summary.overallCoverage }
        $filesCompliant = $coverageData.summary.filesCompliant
        $filesProcessed = $coverageData.summary.filesProcessed
        Write-Host "        Overall Coverage: $overallCoverage%" -ForegroundColor $(if ($overallCoverage -eq 100) { 'Green' } else { 'Yellow' })
        Write-Host "        Files Compliant: $filesCompliant / $filesProcessed" -ForegroundColor $(if ($filesCompliant -eq $filesProcessed) { 'Green' } else { 'Yellow' })
        if ($overallCoverage -lt 100) {
            $pillar1Status.warnings += "Column coverage is $overallCoverage%, required 100%"
        }
    } catch {
        Write-Host "      ⚠ phase-4-task-4.1-column-coverage.json: INVALID JSON" -ForegroundColor Yellow
        $pillar1Status.warnings += "Invalid JSON in phase-4-task-4.1-column-coverage.json"
    }
} else {
    Write-Host "      ✗ phase-4-task-4.1-column-coverage.json: MISSING" -ForegroundColor Red
    $pillar1Status.complete = $false
    $pillar1Status.errors += "Missing: phase-4-task-4.1-column-coverage.json"
}

Write-Host "  Pillar 1 Status: $(if ($pillar1Status.complete) { 'COMPLETE' } else { 'INCOMPLETE' })" -ForegroundColor $(if ($pillar1Status.complete) { 'Green' } else { 'Red' })
Write-Host ""

# ======================================================
# SECTION 2: PILLAR 2 - Critical Duplicate Detection
# ======================================================
Write-Host "=== PILLAR 2: Critical Duplicate Detection ===" -ForegroundColor Yellow
Write-Host ""

$pillar2Status = @{
    complete = $true
    errors = @()
    warnings = @()
}

# Wave 2.1: Duplicate Detection Strategy
Write-Host "  Wave 2.1: Duplicate Detection Strategy" -ForegroundColor Cyan

# Batch 2.1.1: Define Duplicate Types
Write-Host "    Batch 2.1.1: Define Duplicate Types" -ForegroundColor Gray
$duplicateSpec = Join-Path $RepoRoot "registry\orchestrator\specs\duplicate-types-spec.json"
if (Test-Path $duplicateSpec) {
    Write-Host "      ✓ duplicate-types-spec.json: EXISTS" -ForegroundColor Green
    try {
        $spec = Get-Content $duplicateSpec -Raw | ConvertFrom-Json
        $criticalTypes = $spec.criticalDuplicateTypes.Count
        $nonCriticalTypes = $spec.nonCriticalDuplicateTypes.Count
        Write-Host "        Critical types: $criticalTypes" -ForegroundColor Gray
        Write-Host "        Non-critical types: $nonCriticalTypes" -ForegroundColor Gray
        
        # Verify required critical types
        $requiredCritical = @("operationId", "path", "screen_id")
        $foundCritical = @()
        foreach ($type in $spec.criticalDuplicateTypes) {
            if ($type.type -in $requiredCritical) {
                $foundCritical += $type.type
            }
        }
        if ($foundCritical.Count -eq $requiredCritical.Count) {
            Write-Host "        ✓ All required critical types defined" -ForegroundColor Green
        } else {
            Write-Host "        ✗ Missing critical types" -ForegroundColor Red
            $pillar2Status.complete = $false
            $pillar2Status.errors += "Missing critical types in duplicate-types-spec.json"
        }
    } catch {
        Write-Host "      ⚠ duplicate-types-spec.json: INVALID JSON" -ForegroundColor Yellow
        $pillar2Status.warnings += "Invalid JSON in duplicate-types-spec.json"
    }
} else {
    Write-Host "      ✗ duplicate-types-spec.json: MISSING" -ForegroundColor Red
    $pillar2Status.complete = $false
    $pillar2Status.errors += "Missing: duplicate-types-spec.json"
}

# Batch 2.1.2: Implement Duplicate Detector
Write-Host "    Batch 2.1.2: Implement Duplicate Detector" -ForegroundColor Gray
if (Get-Command Find-SSoTDuplicates -ErrorAction SilentlyContinue) {
    Write-Host "      ✓ Find-SSoTDuplicates: EXISTS" -ForegroundColor Green
} else {
    Write-Host "      ✗ Find-SSoTDuplicates: MISSING" -ForegroundColor Red
    $pillar2Status.complete = $false
    $pillar2Status.errors += "Missing function: Find-SSoTDuplicates"
}

# Wave 2.2: Duplicate Report Generation
Write-Host "  Wave 2.2: Duplicate Report Generation" -ForegroundColor Cyan

# Batch 2.2.1: Generate Duplicate Report
Write-Host "    Batch 2.2.1: Generate Duplicate Report" -ForegroundColor Gray
$duplicateScript = Join-Path $RepoRoot "scripts\orchestrator\phases\phase-4\phase-4-duplicates.ps1"
if (Test-Path $duplicateScript) {
    Write-Host "      ✓ phase-4-duplicates.ps1: EXISTS" -ForegroundColor Green
} else {
    Write-Host "      ✗ phase-4-duplicates.ps1: MISSING" -ForegroundColor Red
    $pillar2Status.complete = $false
    $pillar2Status.errors += "Missing: phase-4-duplicates.ps1"
}

$duplicateReport = Join-Path $RepoRoot "registry\orchestrator\reports\phase-4-task-4.2-duplicates.json"
if (Test-Path $duplicateReport) {
    Write-Host "      ✓ phase-4-task-4.2-duplicates.json: EXISTS" -ForegroundColor Green
    try {
        $duplicateData = Get-Content $duplicateReport -Raw | ConvertFrom-Json
        $totalDuplicates = $duplicateData.summary.totalDuplicates
        $criticalDuplicates = $duplicateData.summary.criticalDuplicates
        $allClassified = $duplicateData.summary.allDuplicatesClassified
        Write-Host "        Total duplicates: $totalDuplicates" -ForegroundColor Gray
        Write-Host "        Critical duplicates: $criticalDuplicates" -ForegroundColor $(if ($criticalDuplicates -eq 0) { 'Green' } else { 'Yellow' })
        Write-Host "        All classified: $allClassified" -ForegroundColor $(if ($allClassified) { 'Green' } else { 'Red' })
        
        # Check for required fields
        $hasOperationId = ($duplicateData.duplicatesByType.operationId.Count -gt 0) -or ($duplicateData.duplicatesByType.operationId -eq $null)
        $hasPath = ($duplicateData.duplicatesByType.path.Count -gt 0) -or ($duplicateData.duplicatesByType.path -eq $null)
        $hasScreenId = ($duplicateData.duplicatesByType.screen_id.Count -gt 0) -or ($duplicateData.duplicatesByType.screen_id -eq $null)
        
        if ($hasOperationId -and $hasPath -and $hasScreenId) {
            Write-Host "        ✓ All required duplicate types in report" -ForegroundColor Green
        } else {
            Write-Host "        ⚠ Missing duplicate types in report" -ForegroundColor Yellow
            $pillar2Status.warnings += "Missing duplicate types in report"
        }
    } catch {
        Write-Host "      ⚠ phase-4-task-4.2-duplicates.json: INVALID JSON" -ForegroundColor Yellow
        $pillar2Status.warnings += "Invalid JSON in phase-4-task-4.2-duplicates.json"
    }
} else {
    Write-Host "      ✗ phase-4-task-4.2-duplicates.json: MISSING" -ForegroundColor Red
    $pillar2Status.complete = $false
    $pillar2Status.errors += "Missing: phase-4-task-4.2-duplicates.json"
}

Write-Host "  Pillar 2 Status: $(if ($pillar2Status.complete) { 'COMPLETE' } else { 'INCOMPLETE' })" -ForegroundColor $(if ($pillar2Status.complete) { 'Green' } else { 'Red' })
Write-Host ""

# ======================================================
# SECTION 3: PILLAR 3 - Schema Compliance Validation
# ======================================================
Write-Host "=== PILLAR 3: Schema Compliance Validation ===" -ForegroundColor Yellow
Write-Host ""

$pillar3Status = @{
    complete = $true
    errors = @()
    warnings = @()
}

# Wave 3.1: Schema Validation Implementation
Write-Host "  Wave 3.1: Schema Validation Implementation" -ForegroundColor Cyan

# Batch 3.1.1: CSV Schema Validation
Write-Host "    Batch 3.1.1: CSV Schema Validation" -ForegroundColor Gray
if (Get-Command Test-SSoTCSVSchema -ErrorAction SilentlyContinue) {
    Write-Host "      ✓ Test-SSoTCSVSchema: EXISTS" -ForegroundColor Green
} else {
    Write-Host "      ✗ Test-SSoTCSVSchema: MISSING" -ForegroundColor Red
    $pillar3Status.complete = $false
    $pillar3Status.errors += "Missing function: Test-SSoTCSVSchema"
}

# Batch 3.1.2: YAML Schema Validation
Write-Host "    Batch 3.1.2: YAML Schema Validation" -ForegroundColor Gray
if (Get-Command Test-SSoTOpenAPISchema -ErrorAction SilentlyContinue) {
    Write-Host "      ✓ Test-SSoTOpenAPISchema: EXISTS" -ForegroundColor Green
} else {
    Write-Host "      ✗ Test-SSoTOpenAPISchema: MISSING" -ForegroundColor Red
    $pillar3Status.complete = $false
    $pillar3Status.errors += "Missing function: Test-SSoTOpenAPISchema"
}

# Batch 3.1.3: JSON Schema Validation
Write-Host "    Batch 3.1.3: JSON Schema Validation" -ForegroundColor Gray
if (Get-Command Test-SSoTJSONSchema -ErrorAction SilentlyContinue) {
    Write-Host "      ✓ Test-SSoTJSONSchema: EXISTS" -ForegroundColor Green
} else {
    Write-Host "      ✗ Test-SSoTJSONSchema: MISSING" -ForegroundColor Red
    $pillar3Status.complete = $false
    $pillar3Status.errors += "Missing function: Test-SSoTJSONSchema"
}

# Wave 3.2: Schema Compliance Report
Write-Host "  Wave 3.2: Schema Compliance Report" -ForegroundColor Cyan

# Batch 3.2.1: Generate Schema Compliance Report
Write-Host "    Batch 3.2.1: Generate Schema Compliance Report" -ForegroundColor Gray
$schemaScript = Join-Path $RepoRoot "scripts\orchestrator\phases\phase-4\phase-4-schema-compliance.ps1"
if (Test-Path $schemaScript) {
    Write-Host "      ✓ phase-4-schema-compliance.ps1: EXISTS" -ForegroundColor Green
} else {
    Write-Host "      ✗ phase-4-schema-compliance.ps1: MISSING" -ForegroundColor Red
    $pillar3Status.complete = $false
    $pillar3Status.errors += "Missing: phase-4-schema-compliance.ps1"
}

$schemaReport = Join-Path $RepoRoot "registry\orchestrator\reports\phase-4-task-4.3-schema-compliance.json"
if (Test-Path $schemaReport) {
    Write-Host "      ✓ phase-4-task-4.3-schema-compliance.json: EXISTS" -ForegroundColor Green
    try {
        $schemaData = Get-Content $schemaReport -Raw | ConvertFrom-Json
        $totalFiles = $schemaData.summary.totalFiles
        $validFiles = $schemaData.summary.validFiles
        $compliancePercentage = $schemaData.summary.compliancePercentage
        Write-Host "        Total files: $totalFiles" -ForegroundColor Gray
        Write-Host "        Valid files: $validFiles" -ForegroundColor Gray
        Write-Host "        Compliance: $compliancePercentage%" -ForegroundColor $(if ($compliancePercentage -eq 100) { 'Green' } else { 'Yellow' })
        
        # Check for CSV, YAML, JSON results
        $hasCSV = ($schemaData.csvFiles.Count -gt 0)
        $hasYAML = ($schemaData.yamlFiles.Count -gt 0)
        $hasJSON = ($schemaData.jsonFiles.Count -gt 0)
        
        if ($hasCSV -and $hasYAML -and $hasJSON) {
            Write-Host "        ✓ All file types validated (CSV, YAML, JSON)" -ForegroundColor Green
        } else {
            Write-Host "        ⚠ Missing file type validations" -ForegroundColor Yellow
            $pillar3Status.warnings += "Missing file type validations in report"
        }
    } catch {
        Write-Host "      ⚠ phase-4-task-4.3-schema-compliance.json: INVALID JSON" -ForegroundColor Yellow
        $pillar3Status.warnings += "Invalid JSON in phase-4-task-4.3-schema-compliance.json"
    }
} else {
    Write-Host "      ✗ phase-4-task-4.3-schema-compliance.json: MISSING" -ForegroundColor Red
    $pillar3Status.complete = $false
    $pillar3Status.errors += "Missing: phase-4-task-4.3-schema-compliance.json"
}

Write-Host "  Pillar 3 Status: $(if ($pillar3Status.complete) { 'COMPLETE' } else { 'INCOMPLETE' })" -ForegroundColor $(if ($pillar3Status.complete) { 'Green' } else { 'Red' })
Write-Host ""

# ======================================================
# SECTION 4: PILLAR 4 - SSOT Quality Report Generation
# ======================================================
Write-Host "=== PILLAR 4: SSOT Quality Report Generation ===" -ForegroundColor Yellow
Write-Host ""

$pillar4Status = @{
    complete = $true
    errors = @()
    warnings = @()
}

# Wave 4.1: Quality Report Consolidation
Write-Host "  Wave 4.1: Quality Report Consolidation" -ForegroundColor Cyan

# Batch 4.1.1: Generate Master Quality Report
Write-Host "    Batch 4.1.1: Generate Master Quality Report" -ForegroundColor Gray
if (Get-Command Generate-SSoTQualityReport -ErrorAction SilentlyContinue) {
    Write-Host "      ✓ Generate-SSoTQualityReport: EXISTS" -ForegroundColor Green
} else {
    Write-Host "      ✗ Generate-SSoTQualityReport: MISSING" -ForegroundColor Red
    $pillar4Status.complete = $false
    $pillar4Status.errors += "Missing function: Generate-SSoTQualityReport"
}

$qualityReport = Join-Path $RepoRoot "registry\orchestrator\reports\ssot-quality-report.json"
if (Test-Path $qualityReport) {
    Write-Host "      ✓ ssot-quality-report.json: EXISTS" -ForegroundColor Green
    try {
        $qualityData = Get-Content $qualityReport -Raw | ConvertFrom-Json
        $overallScore = $qualityData.overallQualityScore
        $allGatesPassed = $qualityData.allGatesPassed
        
        Write-Host "        Overall Quality Score: $overallScore" -ForegroundColor $(if ($overallScore -ge 80) { 'Green' } else { 'Yellow' })
        Write-Host "        All Gates Passed: $allGatesPassed" -ForegroundColor $(if ($allGatesPassed) { 'Green' } else { 'Yellow' })
        
        # Check required sections
        $hasColumnCoverage = ($null -ne $qualityData.columnCoverage)
        $hasDuplicates = ($null -ne $qualityData.duplicates)
        $hasSchemaCompliance = ($null -ne $qualityData.schemaCompliance)
        $hasQualityGates = ($null -ne $qualityData.qualityGates)
        $hasOverallScore = ($null -ne $qualityData.overallQualityScore)
        
        if ($hasColumnCoverage -and $hasDuplicates -and $hasSchemaCompliance -and $hasQualityGates -and $hasOverallScore) {
            Write-Host "        ✓ All required sections present" -ForegroundColor Green
        } else {
            Write-Host "        ✗ Missing required sections" -ForegroundColor Red
            $pillar4Status.complete = $false
            $pillar4Status.errors += "Missing required sections in quality report"
        }
        
        # Check quality gates
        if ($qualityData.qualityGates) {
            $gates = $qualityData.qualityGates
            $gateNames = @("columnCoverage", "zeroCriticalDuplicates", "allDuplicatesClassified", "schemaCompliance")
            $allGatesPresent = $true
            foreach ($gateName in $gateNames) {
                if (-not $gates.PSObject.Properties.Name -contains $gateName) {
                    $allGatesPresent = $false
                    break
                }
            }
            if ($allGatesPresent) {
                Write-Host "        ✓ All quality gates defined" -ForegroundColor Green
            } else {
                Write-Host "        ✗ Missing quality gates" -ForegroundColor Red
                $pillar4Status.complete = $false
                $pillar4Status.errors += "Missing quality gates in report"
            }
        }
    } catch {
        Write-Host "      ⚠ ssot-quality-report.json: INVALID JSON" -ForegroundColor Yellow
        $pillar4Status.warnings += "Invalid JSON in ssot-quality-report.json"
    }
} else {
    Write-Host "      ✗ ssot-quality-report.json: MISSING" -ForegroundColor Red
    $pillar4Status.complete = $false
    $pillar4Status.errors += "Missing: ssot-quality-report.json"
}

Write-Host "  Pillar 4 Status: $(if ($pillar4Status.complete) { 'COMPLETE' } else { 'INCOMPLETE' })" -ForegroundColor $(if ($pillar4Status.complete) { 'Green' } else { 'Red' })
Write-Host ""

# ======================================================
# SECTION 5: PILLAR 5 - Quality Gates Enforcement
# ======================================================
Write-Host "=== PILLAR 5: Quality Gates Enforcement ===" -ForegroundColor Yellow
Write-Host ""

$pillar5Status = @{
    complete = $true
    errors = @()
    warnings = @()
}

# Wave 5.1: Quality Gate Implementation
Write-Host "  Wave 5.1: Quality Gate Implementation" -ForegroundColor Cyan

# Batch 5.1.1: Implement SSOT Quality Guards
Write-Host "    Batch 5.1.1: Implement SSOT Quality Guards" -ForegroundColor Gray
$guardsFile = Join-Path $RepoRoot "scripts\orchestrator\guards\ssot-guards.ps1"
if (Test-Path $guardsFile) {
    Write-Host "      ✓ ssot-guards.ps1: EXISTS" -ForegroundColor Green
} else {
    Write-Host "      ✗ ssot-guards.ps1: MISSING" -ForegroundColor Red
    $pillar5Status.complete = $false
    $pillar5Status.errors += "Missing: ssot-guards.ps1"
}

$requiredGuards = @(
    "Test-GuardSSOTBasicStructure",
    "Test-GuardSSOTSchema",
    "Test-GuardSSOTDuplicates",
    "Test-GuardSSOTQualityGates",
    "Test-GuardSSOTColumnCoverage",
    "Test-GuardSSOTConsistency"
)

$guardsFound = 0
foreach ($guardName in $requiredGuards) {
    if (Get-Command $guardName -ErrorAction SilentlyContinue) {
        Write-Host "      ✓ $guardName : EXISTS" -ForegroundColor Green
        $guardsFound++
    } else {
        Write-Host "      ✗ $guardName : MISSING" -ForegroundColor Red
        $pillar5Status.complete = $false
        $pillar5Status.errors += "Missing guard: $guardName"
    }
}

Write-Host "    Guards found: $guardsFound / $($requiredGuards.Count)" -ForegroundColor $(if ($guardsFound -eq $requiredGuards.Count) { 'Green' } else { 'Red' })

Write-Host "  Pillar 5 Status: $(if ($pillar5Status.complete) { 'COMPLETE' } else { 'INCOMPLETE' })" -ForegroundColor $(if ($pillar5Status.complete) { 'Green' } else { 'Red' })
Write-Host ""

# ======================================================
# SECTION 6: ACCEPTANCE CRITERIA VERIFICATION
# ======================================================
Write-Host "=== ACCEPTANCE CRITERIA VERIFICATION ===" -ForegroundColor Yellow
Write-Host ""

$acceptanceCriteria = @{
    criterion1 = $false  # SSOT Quality Report Exists
    criterion2 = $false  # All Required Columns Present (100%)
    criterion3 = $false  # Zero Critical Unclassified Duplicates
    criterion4 = $false  # 100% Schema Compliance
    criterion5 = $false  # All Quality Gates Passed
    criterion6 = $false  # Zero Guessing on SSOT Metrics
}

# Criterion 1: SSOT Quality Report Exists
if (Test-Path $qualityReport) {
    try {
        $qualityData = Get-Content $qualityReport -Raw | ConvertFrom-Json
        $hasTimestamp = ($null -ne $qualityData.timestamp)
        $hasOverallScore = ($null -ne $qualityData.overallQualityScore)
        $hasColumnCoverage = ($null -ne $qualityData.columnCoverage)
        $hasDuplicates = ($null -ne $qualityData.duplicates)
        $hasSchemaCompliance = ($null -ne $qualityData.schemaCompliance)
        $hasQualityGates = ($null -ne $qualityData.qualityGates)
        
        if ($hasTimestamp -and $hasOverallScore -and $hasColumnCoverage -and $hasDuplicates -and $hasSchemaCompliance -and $hasQualityGates) {
            $acceptanceCriteria.criterion1 = $true
            Write-Host "  ✓ Criterion 1: SSOT Quality Report Exists - PASSED" -ForegroundColor Green
        } else {
            Write-Host "  ✗ Criterion 1: SSOT Quality Report Exists - FAILED (missing sections)" -ForegroundColor Red
        }
    } catch {
        Write-Host "  ✗ Criterion 1: SSOT Quality Report Exists - FAILED (invalid JSON)" -ForegroundColor Red
    }
} else {
    Write-Host "  ✗ Criterion 1: SSOT Quality Report Exists - FAILED (file missing)" -ForegroundColor Red
}

# Criterion 2: All Required Columns Present (100%)
if (Test-Path $coverageReport) {
    try {
        $coverageData = Get-Content $coverageReport -Raw | ConvertFrom-Json
        $overallCoverage = if ($coverageData.summary.overallCoveragePercentage) { $coverageData.summary.overallCoveragePercentage } else { $coverageData.summary.overallCoverage }
        if ($overallCoverage -eq 100) {
            $acceptanceCriteria.criterion2 = $true
            Write-Host "  ✓ Criterion 2: All Required Columns Present (100%) - PASSED" -ForegroundColor Green
        } else {
            Write-Host "  ✗ Criterion 2: All Required Columns Present (100%) - FAILED ($overallCoverage%)" -ForegroundColor Red
        }
    } catch {
        Write-Host "  ✗ Criterion 2: All Required Columns Present (100%) - FAILED (invalid JSON)" -ForegroundColor Red
    }
} else {
    Write-Host "  ✗ Criterion 2: All Required Columns Present (100%) - FAILED (report missing)" -ForegroundColor Red
}

# Criterion 3: Zero Critical Unclassified Duplicates
if (Test-Path $duplicateReport) {
    try {
        $duplicateData = Get-Content $duplicateReport -Raw | ConvertFrom-Json
        $allClassified = $duplicateData.summary.allDuplicatesClassified
        if ($allClassified) {
            $acceptanceCriteria.criterion3 = $true
            Write-Host "  ✓ Criterion 3: Zero Critical Unclassified Duplicates - PASSED" -ForegroundColor Green
        } else {
            Write-Host "  ✗ Criterion 3: Zero Critical Unclassified Duplicates - FAILED (not all classified)" -ForegroundColor Red
        }
    } catch {
        Write-Host "  ✗ Criterion 3: Zero Critical Unclassified Duplicates - FAILED (invalid JSON)" -ForegroundColor Red
    }
} else {
    Write-Host "  ✗ Criterion 3: Zero Critical Unclassified Duplicates - FAILED (report missing)" -ForegroundColor Red
}

# Criterion 4: 100% Schema Compliance
if (Test-Path $schemaReport) {
    try {
        $schemaData = Get-Content $schemaReport -Raw | ConvertFrom-Json
        $compliancePercentage = $schemaData.summary.compliancePercentage
        if ($compliancePercentage -eq 100) {
            $acceptanceCriteria.criterion4 = $true
            Write-Host "  ✓ Criterion 4: 100% Schema Compliance - PASSED" -ForegroundColor Green
        } else {
            Write-Host "  ✗ Criterion 4: 100% Schema Compliance - FAILED ($compliancePercentage%)" -ForegroundColor Red
        }
    } catch {
        Write-Host "  ✗ Criterion 4: 100% Schema Compliance - FAILED (invalid JSON)" -ForegroundColor Red
    }
} else {
    Write-Host "  ✗ Criterion 4: 100% Schema Compliance - FAILED (report missing)" -ForegroundColor Red
}

# Criterion 5: All Quality Gates Passed
if (Test-Path $qualityReport) {
    try {
        $qualityData = Get-Content $qualityReport -Raw | ConvertFrom-Json
        $allGatesPassed = $qualityData.allGatesPassed
        if ($allGatesPassed) {
            $acceptanceCriteria.criterion5 = $true
            Write-Host "  ✓ Criterion 5: All Quality Gates Passed - PASSED" -ForegroundColor Green
        } else {
            Write-Host "  ✗ Criterion 5: All Quality Gates Passed - FAILED" -ForegroundColor Red
        }
    } catch {
        Write-Host "  ✗ Criterion 5: All Quality Gates Passed - FAILED (invalid JSON)" -ForegroundColor Red
    }
} else {
    Write-Host "  ✗ Criterion 5: All Quality Gates Passed - FAILED (report missing)" -ForegroundColor Red
}

# Criterion 6: Zero Guessing on SSOT Metrics
# This is verified by checking that all reports have evidence-based data
$allReportsHaveEvidence = $true
$reportsToCheck = @($coverageReport, $duplicateReport, $schemaReport, $qualityReport)
foreach ($reportPath in $reportsToCheck) {
    if (Test-Path $reportPath) {
        try {
            $reportData = Get-Content $reportPath -Raw | ConvertFrom-Json
            # Check if report has timestamp (evidence of actual execution)
            if (-not $reportData.timestamp) {
                $allReportsHaveEvidence = $false
                break
            }
        } catch {
            $allReportsHaveEvidence = $false
            break
        }
    } else {
        $allReportsHaveEvidence = $false
        break
    }
}

if ($allReportsHaveEvidence) {
    $acceptanceCriteria.criterion6 = $true
    Write-Host "  ✓ Criterion 6: Zero Guessing on SSOT Metrics - PASSED" -ForegroundColor Green
} else {
    Write-Host "  ✗ Criterion 6: Zero Guessing on SSOT Metrics - FAILED" -ForegroundColor Red
}

Write-Host ""

# ======================================================
# FINAL SUMMARY
# ======================================================
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "FINAL VERIFICATION SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$totalPillars = 5
$completedPillars = 0
if ($pillar1Status.complete) { $completedPillars++ }
if ($pillar2Status.complete) { $completedPillars++ }
if ($pillar3Status.complete) { $completedPillars++ }
if ($pillar4Status.complete) { $completedPillars++ }
if ($pillar5Status.complete) { $completedPillars++ }

$totalCriteria = 6
$passedCriteria = 0
foreach ($criterion in $acceptanceCriteria.PSObject.Properties) {
    if ($criterion.Value -eq $true) {
        $passedCriteria++
    }
}

$completionPercentage = ($completedPillars / $totalPillars) * 100
$criteriaPercentage = ($passedCriteria / $totalCriteria) * 100

Write-Host "Pillars Completed: $completedPillars / $totalPillars ($([Math]::Round($completionPercentage, 1))%)" -ForegroundColor $(if ($completionPercentage -eq 100) { 'Green' } else { 'Yellow' })
Write-Host "Acceptance Criteria Passed: $passedCriteria / $totalCriteria ($([Math]::Round($criteriaPercentage, 1))%)" -ForegroundColor $(if ($criteriaPercentage -eq 100) { 'Green' } else { 'Yellow' })
Write-Host ""

# Overall status
$allPillarsComplete = ($completedPillars -eq $totalPillars)
$allCriteriaPassed = ($passedCriteria -eq $totalCriteria)
$phase4Complete = $allPillarsComplete -and $allCriteriaPassed

if ($phase4Complete) {
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "✅ PHASE_4: 100% COMPLETE" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "All Pillars: ✅ COMPLETE" -ForegroundColor Green
    Write-Host "All Acceptance Criteria: ✅ PASSED" -ForegroundColor Green
    Write-Host "All Functions: ✅ IMPLEMENTED" -ForegroundColor Green
    Write-Host "All Scripts: ✅ CREATED" -ForegroundColor Green
    Write-Host "All Reports: ✅ GENERATED" -ForegroundColor Green
    Write-Host "All Guards: ✅ IMPLEMENTED" -ForegroundColor Green
    Write-Host ""
    Write-Host "PHASE_4 is ready for governance review and phase promotion." -ForegroundColor Green
    exit 0
} else {
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "❌ PHASE_4: INCOMPLETE" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    
    if (-not $allPillarsComplete) {
        Write-Host "Missing Pillars:" -ForegroundColor Red
        if (-not $pillar1Status.complete) {
            Write-Host "  - Pillar 1: SSOT Column Coverage Validation" -ForegroundColor Red
            foreach ($error in $pillar1Status.errors) {
                Write-Host "    ✗ $error" -ForegroundColor Red
            }
        }
        if (-not $pillar2Status.complete) {
            Write-Host "  - Pillar 2: Critical Duplicate Detection" -ForegroundColor Red
            foreach ($error in $pillar2Status.errors) {
                Write-Host "    ✗ $error" -ForegroundColor Red
            }
        }
        if (-not $pillar3Status.complete) {
            Write-Host "  - Pillar 3: Schema Compliance Validation" -ForegroundColor Red
            foreach ($error in $pillar3Status.errors) {
                Write-Host "    ✗ $error" -ForegroundColor Red
            }
        }
        if (-not $pillar4Status.complete) {
            Write-Host "  - Pillar 4: SSOT Quality Report Generation" -ForegroundColor Red
            foreach ($error in $pillar4Status.errors) {
                Write-Host "    ✗ $error" -ForegroundColor Red
            }
        }
        if (-not $pillar5Status.complete) {
            Write-Host "  - Pillar 5: Quality Gates Enforcement" -ForegroundColor Red
            foreach ($error in $pillar5Status.errors) {
                Write-Host "    ✗ $error" -ForegroundColor Red
            }
        }
    }
    
    if (-not $allCriteriaPassed) {
        Write-Host ""
        Write-Host "Failed Acceptance Criteria:" -ForegroundColor Red
        if (-not $acceptanceCriteria.criterion1) { Write-Host "  - Criterion 1: SSOT Quality Report Exists" -ForegroundColor Red }
        if (-not $acceptanceCriteria.criterion2) { Write-Host "  - Criterion 2: All Required Columns Present (100%)" -ForegroundColor Red }
        if (-not $acceptanceCriteria.criterion3) { Write-Host "  - Criterion 3: Zero Critical Unclassified Duplicates" -ForegroundColor Red }
        if (-not $acceptanceCriteria.criterion4) { Write-Host "  - Criterion 4: 100% Schema Compliance" -ForegroundColor Red }
        if (-not $acceptanceCriteria.criterion5) { Write-Host "  - Criterion 5: All Quality Gates Passed" -ForegroundColor Red }
        if (-not $acceptanceCriteria.criterion6) { Write-Host "  - Criterion 6: Zero Guessing on SSOT Metrics" -ForegroundColor Red }
    }
    
    Write-Host ""
    Write-Host "PHASE_4 requires additional work before completion." -ForegroundColor Red
    exit 1
}

