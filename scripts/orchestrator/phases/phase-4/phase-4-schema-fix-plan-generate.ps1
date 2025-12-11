# ======================================================
# PHASE_4: Schema Fix Plan Generator
# Wave 7.2: Design Patch Rules (No-Apply only)
# ======================================================
# Purpose: Generate schema-fix-plan.csv from violations
# Output: schema-fix-plan.csv
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$ViolationsReportPath = "registry\ssot\remediation\schema-violations-expanded.json",
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath = "registry\ssot\remediation\schema-fix-plan.csv"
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
Write-Host "PHASE_4: Schema Fix Plan Generator" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Repository Root: $RepoRoot" -ForegroundColor Cyan
Write-Host ""

# Load violations report
$violationsReportFile = Join-Path $RepoRoot $ViolationsReportPath
if (-not (Test-Path $violationsReportFile)) {
    Write-Error "Violations report not found: $violationsReportFile"
    exit 1
}

Write-Host "Loading violations report..." -ForegroundColor Cyan
try {
    $violationsReport = Get-Content $violationsReportFile -Raw | ConvertFrom-Json
} catch {
    Write-Error "Failed to parse violations report: $_"
    exit 1
}

# Ensure output directory exists
$OutputDir = Split-Path (Join-Path $RepoRoot $OutputPath) -Parent
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
}

$OutputFile = Join-Path $RepoRoot $OutputPath

# Function to determine fix action and new value
function Get-FixAction {
    param(
        [PSCustomObject]$Violation,
        [string]$FilePath
    )
    
    $action = "SET_VALUE"
    $newValue = ""
    $reason = ""
    
    switch ($Violation.violation_type) {
        "RequiredEmpty" {
            # Try to infer value from context or use default
            switch ($Violation.column) {
                "SurfaceId" {
                    # Try to infer from ScreenId or RelatedService
                    try {
                        $csvContent = Get-Content $FilePath -ErrorAction SilentlyContinue
                        if ($csvContent -and $csvContent.Count -gt $Violation.row_number) {
                            $headers = ($csvContent[0] -split ',').ForEach({ $_.Trim() })
                            $dataRow = ($csvContent[$Violation.row_number] -split ',').ForEach({ $_.Trim() })
                            
                            $screenIdIdx = [array]::IndexOf($headers, "ScreenId")
                            $relatedServiceIdx = [array]::IndexOf($headers, "RelatedService")
                            
                            if ($screenIdIdx -ge 0 -and $screenIdIdx -lt $dataRow.Count) {
                                $screenId = $dataRow[$screenIdIdx]
                                # Infer from ScreenId pattern
                                if ($screenId -match '^DASH_') {
                                    $newValue = "DASH-ADMIN"
                                    $reason = "Inferred from ScreenId pattern (DASH_*)"
                                } elseif ($screenId -match '^APP_') {
                                    $newValue = "APP-USER"
                                    $reason = "Inferred from ScreenId pattern (APP_*)"
                                }
                            }
                            
                            if (-not $newValue -and $relatedServiceIdx -ge 0 -and $relatedServiceIdx -lt $dataRow.Count) {
                                $service = $dataRow[$relatedServiceIdx]
                                if ($service) {
                                    $newValue = "DASH-ADMIN"
                                    $reason = "Inferred from RelatedService"
                                }
                            }
                            
                            if (-not $newValue) {
                                $newValue = "UNKNOWN"
                                $reason = "Cannot infer - requires manual review"
                            }
                        } else {
                            $newValue = "UNKNOWN"
                            $reason = "Cannot read file to infer value"
                        }
                    } catch {
                        $newValue = "UNKNOWN"
                        $reason = "Error reading file: $_"
                    }
                }
                "ScreenTitle" {
                    # Try to infer from ScreenId
                    try {
                        $csvContent = Get-Content $FilePath -ErrorAction SilentlyContinue
                        if ($csvContent -and $csvContent.Count -gt $Violation.row_number) {
                            $headers = ($csvContent[0] -split ',').ForEach({ $_.Trim() })
                            $dataRow = ($csvContent[$Violation.row_number] -split ',').ForEach({ $_.Trim() })
                            
                            $screenIdIdx = [array]::IndexOf($headers, "ScreenId")
                            if ($screenIdIdx -ge 0 -and $screenIdIdx -lt $dataRow.Count) {
                                $screenId = $dataRow[$screenIdIdx]
                                $newValue = $screenId -replace '_', ' ' -replace '([a-z])([A-Z])', '$1 $2'
                                $reason = "Inferred from ScreenId"
                            } else {
                                $newValue = "Untitled Screen"
                                $reason = "Default value - requires manual review"
                            }
                        } else {
                            $newValue = "Untitled Screen"
                            $reason = "Cannot read file to infer value"
                        }
                    } catch {
                        $newValue = "Untitled Screen"
                        $reason = "Error reading file: $_"
                    }
                }
                "Status" {
                    $newValue = "ACTIVE"
                    $reason = "Default status"
                }
                "method" {
                    # Try to infer from path or operationId
                    try {
                        $csvContent = Get-Content $FilePath -ErrorAction SilentlyContinue
                        if ($csvContent -and $csvContent.Count -gt $Violation.row_number) {
                            $headers = ($csvContent[0] -split ',').ForEach({ $_.Trim() })
                            $dataRow = ($csvContent[$Violation.row_number] -split ',').ForEach({ $_.Trim() })
                            
                            $pathIdx = [array]::IndexOf($headers, "path")
                            if ($pathIdx -ge 0 -and $pathIdx -lt $dataRow.Count) {
                                $path = $dataRow[$pathIdx]
                                # Default to GET for most paths
                                $newValue = "GET"
                                $reason = "Default HTTP method"
                            } else {
                                $newValue = "GET"
                                $reason = "Default HTTP method - requires manual review"
                            }
                        } else {
                            $newValue = "GET"
                            $reason = "Cannot read file - defaulting to GET"
                        }
                    } catch {
                        $newValue = "GET"
                        $reason = "Error reading file - defaulting to GET"
                    }
                }
                "path" {
                    $action = "MOVE_TO_TOBEREMOVED"
                    $newValue = ""
                    $reason = "Required path is empty - cannot infer, move to to_be_removed"
                }
                default {
                    $newValue = "PLACEHOLDER"
                    $reason = "Requires manual review - placeholder value"
                }
            }
        }
        "WrongType" {
            # Convert to correct type
            switch ($Violation.expected_rule) {
                { $_ -match "boolean" } {
                    # Convert string to boolean
                    $currentVal = $Violation.current_value
                    if ($currentVal -match '^(true|1|yes)$' -or $currentVal -match '^(false|0|no)$') {
                        if ($currentVal -match '^(true|1|yes)$') {
                            $newValue = "true"
                        } else {
                            $newValue = "false"
                        }
                        $reason = "Converted string to boolean"
                    } elseif ($currentVal -match '^(JwtAuthGuard|IdempotencyGuard|RbacGuard|navigation|action)$') {
                        # These are guard names or action types, not booleans
                        # Move column value to a different column or set to true
                        $newValue = "true"
                        $reason = "Guard/action type detected - setting to true (original value should be moved to guards/type column)"
                    } elseif ($currentVal -eq "none") {
                        $newValue = "false"
                        $reason = "Converted 'none' to false"
                    } else {
                        $newValue = "false"
                        $reason = "Unknown value - defaulting to false"
                    }
                }
                default {
                    $action = "NORMALIZE"
                    $newValue = $Violation.current_value
                    $reason = "Type normalization required - manual review needed"
                }
            }
        }
        "InvalidFormat" {
            $action = "NORMALIZE"
            $newValue = $Violation.current_value
            $reason = "Format normalization required - manual review needed"
        }
        "StructureError" {
            $action = "MOVE_TO_TOBEREMOVED"
            $newValue = ""
            $reason = "Structure error - cannot fix automatically"
        }
        default {
            $action = "SET_VALUE"
            $newValue = "PLACEHOLDER"
            $reason = "Unknown violation type - requires manual review"
        }
    }
    
    return @{
        action_type = $action
        new_value = $newValue
        reason = $reason
    }
}

# Generate fix plan
Write-Host "Generating fix plan..." -ForegroundColor Cyan
$fixPlanRows = @()

foreach ($violation in $violationsReport.violations) {
    $filePath = Join-Path $RepoRoot $violation.file
    $fix = Get-FixAction -Violation $violation -FilePath $filePath
    
    $fixPlanRows += [PSCustomObject]@{
        file = $violation.file
        row_key = $violation.row_key
        row_number = $violation.row_number
        column = $violation.column
        action_type = $fix.action_type
        new_value = $fix.new_value
        reason = $fix.reason
        violation_type = $violation.violation_type
        current_value = $violation.current_value
        expected_rule = $violation.expected_rule
    }
}

# Save to CSV using Export-Csv for proper formatting
Write-Host "Saving fix plan..." -ForegroundColor Cyan
try {
    $fixPlanRows | Export-Csv -Path $OutputFile -Encoding UTF8 -NoTypeInformation
    Write-Host "Fix plan saved to: $OutputFile" -ForegroundColor Green
} catch {
    Write-Error "Failed to save fix plan: $_"
    exit 1
}

# Display summary
Write-Host ""
Write-Host "=== SUMMARY ===" -ForegroundColor Cyan
$totalActions = $fixPlanRows.Count
$setValueCount = ($fixPlanRows | Where-Object { $_.action_type -eq "SET_VALUE" }).Count
$normalizeCount = ($fixPlanRows | Where-Object { $_.action_type -eq "NORMALIZE" }).Count
$moveToLegacyCount = ($fixPlanRows | Where-Object { $_.action_type -eq "MOVE_TO_LEGACY" }).Count
$moveToToBeRemovedCount = ($fixPlanRows | Where-Object { $_.action_type -eq "MOVE_TO_TOBEREMOVED" }).Count

Write-Host "Total Fix Actions: $totalActions" -ForegroundColor Gray
Write-Host "  SET_VALUE: $setValueCount" -ForegroundColor Gray
Write-Host "  NORMALIZE: $normalizeCount" -ForegroundColor Gray
Write-Host "  MOVE_TO_LEGACY: $moveToLegacyCount" -ForegroundColor Gray
Write-Host "  MOVE_TO_TOBEREMOVED: $moveToToBeRemovedCount" -ForegroundColor Gray

Write-Host ""
Write-Host "✅ Fix plan generated!" -ForegroundColor Green
Write-Host ""
Write-Host "Note: This is PREPARE ONLY mode. No actual changes have been made." -ForegroundColor Yellow
Write-Host "Review the fix plan before applying any changes." -ForegroundColor Yellow

