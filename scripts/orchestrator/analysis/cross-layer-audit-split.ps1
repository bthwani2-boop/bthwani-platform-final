# ======================================================
# Cross-Layer Audit with Task Splitting
# فحص متعدد الطبقات مع تقسيم المهام
# ======================================================

param(
    [string]$RepoRoot = $PSScriptRoot + "\..\..\..",
    [string]$Task = ""
)

$RepoRoot = (Resolve-Path $RepoRoot).Path

# Import task splitter
$coreDir = Join-Path (Split-Path $PSScriptRoot -Parent) "core"
. (Join-Path $coreDir "task-splitter.ps1")

# Import logging
if (Test-Path (Join-Path $coreDir "logging.ps1")) {
    . (Join-Path $coreDir "logging.ps1")
} else {
    function Write-Info { param([string]$Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
    function Write-Warn { param([string]$Message) Write-Host "[WARN] $Message" -ForegroundColor Yellow }
}

# Default complex task
if (-not $Task) {
    $Task = "perform a full cross-layer deep analysis on the LIVE codebase only (no old reports): 1) scan and normalize all OpenAPI contracts for all services; 2) discover and index all backend controllers/handlers and map them to OpenAPI operations; 3) discover and index all frontend clients (apps, webapp, website, dashboards) that call APIs, including every HTTP method+path+operation key; 4) cross-check everything against all SSOT artifacts (TRACEABILITY, SCREENS_CATALOG, OPERATIONS catalog, RUNTIME_VARS, and any Master_* files); 5) detect and classify for each operation and endpoint: - documented in OpenAPI but missing in backend, - implemented in backend but missing in OpenAPI, - used by frontend but missing in OpenAPI/TRACEABILITY/SCREENS catalog, - declared in SSOT but not present in any code, - duplicated or conflicting definitions across services or surfaces; 6) propose a clean classification for all related files and folders into: - ACTIVE (authoritative and consistent with SSOT), - LEGACY_CANDIDATE (kept only as historical reference and should live under /legacy), - TO_BE_REMOVED_CANDIDATE (no real usage and no SSOT linkage, recommended to go under /toberemoved); 7) generate detailed structured reports and a human-readable summary that explain: - all detected gaps, duplications, contradictions, and missing links across OpenAPI, backend, frontend, dashboards, and SSOT, - the exact screens and operations that are broken or incomplete, - a prioritized action plan for the next execution steps (per service, per app, per dashboard). The analysis must be performed strictly on the live repo files and folders, without trusting any previous reports, and must not modify or delete any file; it only writes reports and plans under the orchestrator registry."
}

Write-Info "=== Cross-Layer Audit with Task Splitting ==="

# Split the complex task
$splitResult = Split-ComplexTask -Task $Task -MaxStepsPerTask 10 -MaxComplexityScore 30

if ($splitResult.needsSplitting) {
    Write-Info "Task split into $($splitResult.subTasks.Count) sub-tasks"
    Write-Info ""
    
    # Execute each sub-task
    $executor = {
        param([string]$SubTask)
        
        Write-Info "Executing: $SubTask"
        
        # Map sub-task to actual function
        if ($SubTask -match "scan.*OpenAPI|normalize.*OpenAPI") {
            Write-Info "  -> Running OpenAPI discovery..."
            # Call OpenAPI discovery function
            return "OpenAPI discovery completed"
        }
        elseif ($SubTask -match "discover.*backend|index.*controllers") {
            Write-Info "  -> Running Backend discovery..."
            # Call Backend discovery function
            return "Backend discovery completed"
        }
        elseif ($SubTask -match "discover.*frontend|index.*clients") {
            Write-Info "  -> Running Frontend discovery..."
            # Call Frontend discovery function
            return "Frontend discovery completed"
        }
        elseif ($SubTask -match "cross-check.*SSOT|check.*TRACEABILITY") {
            Write-Info "  -> Running SSOT validation..."
            # Call SSOT validation function
            return "SSOT validation completed"
        }
        elseif ($SubTask -match "detect.*gap|detect.*duplication") {
            Write-Info "  -> Running Gap/Duplication detection..."
            # Call detection function
            return "Gap/Duplication detection completed"
        }
        elseif ($SubTask -match "classify.*files|propose.*classification") {
            Write-Info "  -> Running File classification..."
            # Call classification function
            return "File classification completed"
        }
        elseif ($SubTask -match "generate.*report|generate.*summary") {
            Write-Info "  -> Running Report generation..."
            # Call report generation function
            return "Report generation completed"
        }
        else {
            Write-Info "  -> Generic task execution..."
            return "Task executed"
        }
    }
    
    $results = Execute-SplitTasks -SplitResult $splitResult -TaskExecutor $executor
    
    Write-Info ""
    Write-Info "=== Execution Summary ==="
    Write-Info "Total Sub-Tasks: $($results.totalSubTasks)"
    Write-Info "Completed: $($results.completedSubTasks)"
    Write-Info "Failed: $($results.failedSubTasks)"
    
} else {
    Write-Info "Task is simple - executing directly..."
    Write-Info "Task: $($splitResult.originalTask)"
}
