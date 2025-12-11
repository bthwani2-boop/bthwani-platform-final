#!/usr/bin/env pwsh
<#
    run-analyze-operations-complete.ps1
    ORC Command: Analyze Operations Complete
    
    Performs a comprehensive 100% accurate inventory of all operations across:
    - All NestJS Controllers (with decorators, paths, methods)
    - All DTOs linked to each operation
    - All Services linked to each Controller
    - All OpenAPI documented operations
    - Complete comparison Backend ↔ OpenAPI
    - Detection of operations outside live code
    - Duplication and conflict detection
    
    Output: 3 mandatory JSON reports for orchestrator tracking:
    - operations_livecode.json
    - operations_outlivecode.json
    - operations_diff_map.json
    
    Usage:
        ORC -Analyze OperationsComplete
        pwsh scripts/orchestrator/run-analyze-operations-complete.ps1
#>

[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory = $false)]
    [ValidateSet('analyze', 'report')]
    [string]$Mode = 'analyze'
)

$ErrorActionPreference = 'Stop'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent (Split-Path -Parent $ScriptDir)
$ReportsDir = Join-Path $RepoRoot 'registry/orchestrator/reports'

# Ensure reports directory exists
if (-not (Test-Path $ReportsDir)) {
    New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "OPERATIONS COMPLETE ANALYSIS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Run TypeScript analysis script
$AnalysisScript = Join-Path $ScriptDir 'analyze-operations-complete.ts'

if (-not (Test-Path $AnalysisScript)) {
    Write-Error "Analysis script not found: $AnalysisScript"
    exit 1
}

Write-Host "🔍 Running comprehensive operations analysis..." -ForegroundColor Yellow
Write-Host ""

try {
    # Run the TypeScript analysis
    $output = & npx tsx $AnalysisScript 2>&1
    
    # Display output
    $output | ForEach-Object {
        if ($_ -match '^\s*(✓|✅|📈|📁)') {
            Write-Host $_ -ForegroundColor Green
        } elseif ($_ -match '^\s*(⚠|⚠️|🔎|📂|📖|📊|📋|🔄|💾)') {
            Write-Host $_ -ForegroundColor Yellow
        } elseif ($_ -match '^\s*(❌|ERROR)') {
            Write-Host $_ -ForegroundColor Red
        } else {
            Write-Host $_
        }
    }
    
    # Check if reports were generated
    $liveCodeReport = Join-Path $ReportsDir 'operations_livecode.json'
    $outOfLiveCodeReport = Join-Path $ReportsDir 'operations_outlivecode.json'
    $diffMapReport = Join-Path $ReportsDir 'operations_diff_map.json'
    
    if (-not (Test-Path $liveCodeReport) -or -not (Test-Path $outOfLiveCodeReport) -or -not (Test-Path $diffMapReport)) {
        Write-Error "Failed to generate all required reports"
        exit 1
    }
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "ANALYSIS COMPLETE" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    
    # Display summary if in report mode
    if ($Mode -eq 'report' -or $Mode -eq 'analyze') {
        Write-Host "📊 SUMMARY:" -ForegroundColor Cyan
        Write-Host ""
        
        try {
            $liveCode = Get-Content $liveCodeReport -Raw | ConvertFrom-Json
            $diffMap = Get-Content $diffMapReport -Raw | ConvertFrom-Json
            
            Write-Host "LIVE CODE OPERATIONS:" -ForegroundColor Green
            Write-Host "  Total Operations: $($liveCode.statistics.totalOperations)"
            Write-Host "  Total Controllers: $($liveCode.statistics.totalControllers)"
            Write-Host "  Total Services: $($liveCode.statistics.totalServices)"
            Write-Host "  Total DTOs: $($liveCode.statistics.totalDTOs)"
            Write-Host ""
            
            Write-Host "COMPARISON RESULTS:" -ForegroundColor Yellow
            Write-Host "  OpenAPI Operations: $($diffMap.statistics.totalOpenApi)"
            Write-Host "  Matched: $($diffMap.statistics.totalMatched)"
            Write-Host "  Live Code Only: $($diffMap.statistics.totalLiveCodeOnly)"
            Write-Host "  OpenAPI Only (Out of Live): $($diffMap.statistics.totalOpenApiOnly)"
            Write-Host "  Match Rate: $([math]::Round($diffMap.statistics.matchRate, 2))%"
            Write-Host "  Duplicates: $($diffMap.statistics.totalDuplicates)"
            Write-Host "  Conflicts: $($diffMap.statistics.totalConflicts)"
            Write-Host ""
        } catch {
            Write-Warning "Could not parse reports for summary: $_"
        }
        
        Write-Host "REPORTS GENERATED:" -ForegroundColor Magenta
        Write-Host "  ✓ $liveCodeReport"
        Write-Host "  ✓ $outOfLiveCodeReport"
        Write-Host "  ✓ $diffMapReport"
        Write-Host ""
    }
    
    Write-Host "✅ Analysis completed successfully!" -ForegroundColor Green
    Write-Host ""
    
    exit 0
    
} catch {
    Write-Error "Analysis failed: $_"
    Write-Host ""
    Write-Host "Stack trace:" -ForegroundColor Red
    Write-Host $_.ScriptStackTrace -ForegroundColor Red
    exit 1
}

