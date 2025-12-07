# ======================================================
# Layer 3: Naming Schema Enforcer
# ======================================================
# Orchestrator Charter v1.0 - Unified Naming Governance
# ======================================================

function Test-NamingCompliance {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FileName,
        [Parameter(Mandatory = $true)]
        [string]$FileType
    )
    
    $violations = @()
    
    # Rule: No temporary/random names
    $badPatterns = @(
        "new_", "final", "copy", "backup", "temp", "misc", 
        "old", "test_", "_(1)", "_(2)", "final2", "final_final"
    )
    
    foreach ($pattern in $badPatterns) {
        if ($FileName -match $pattern) {
            $violations += "Contains forbidden pattern: '$pattern'"
        }
    }
    
    # Rule: Must follow naming schema
    $schema = Get-NamingSchema -FileType $FileType
    if ($schema -and -not ($FileName -match $schema.pattern)) {
        $violations += "Does not match naming schema: $($schema.pattern)"
    }
    
    return $violations
}

function Get-NamingSchema {
    param([string]$FileType)
    
    $schemas = @{
        "master-openapi" = @{ pattern = "^Master_OpenAPI\.yaml$"; example = "Master_OpenAPI.yaml" }
        "master-screens" = @{ pattern = "^Master_SCREENS_CATALOG\.csv$"; example = "Master_SCREENS_CATALOG.csv" }
        "master-trace" = @{ pattern = "^Master_TRACEABILITY\.csv$"; example = "Master_TRACEABILITY.csv" }
        "master-runtime" = @{ pattern = "^Master_RUNTIME_VARS_CATALOG\.csv$"; example = "Master_RUNTIME_VARS_CATALOG.csv" }
        "orchestrator-report" = @{ pattern = "^active-report\.json$"; example = "active-report.json" }
        "orchestrator-plan" = @{ pattern = "^PLAN-\d{8}-\w+\.json$"; example = "PLAN-20251207-abc123.json" }
        "orchestrator-session" = @{ pattern = "^SESSION-\d{8}-\d+\.json$"; example = "SESSION-20251207-001.json" }
        "business-logic-graph" = @{ pattern = "^BusinessLogicGraph\.json$"; example = "BusinessLogicGraph.json" }
    }
    
    return $schemas[$FileType]
}

function Get-CanonicalFileName {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FileType,
        [Parameter(Mandatory = $false)]
        [string]$ServiceCode,
        [Parameter(Mandatory = $false)]
        [string]$Version
    )
    
    $nameMap = @{
        "master-openapi" = "Master_OpenAPI.yaml"
        "master-screens" = "Master_SCREENS_CATALOG.csv"
        "master-trace" = "Master_TRACEABILITY.csv"
        "master-runtime" = "Master_RUNTIME_VARS_CATALOG.csv"
        "ia-map" = "IA_MAP.json"
        "business-logic-graph" = "BusinessLogicGraph.json"
        "openapi-service" = if ($ServiceCode) { "$ServiceCode.openapi.yaml" } else { $null }
    }
    
    $baseName = $nameMap[$FileType]
    if (-not $baseName) {
        Write-Warn "Unknown file type: $FileType"
        return $null
    }
    
    # Versioning: only if explicitly needed
    if ($Version -and $Version -ne "current") {
        $ext = [System.IO.Path]::GetExtension($baseName)
        $nameWithoutExt = [System.IO.Path]::GetFileNameWithoutExtension($baseName)
        return "${nameWithoutExt}_v${Version}${ext}"
    }
    
    return $baseName
}

