# ======================================================
# Check Component Audit Structure
# ======================================================

$ErrorActionPreference = "Stop"
$RepoRoot = $PWD

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " COMPONENT AUDIT STRUCTURE CHECK" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Find latest component audit
$reportsPath = Join-Path $RepoRoot "registry/orchestrator/reports"
$auditFiles = Get-ChildItem -Path $reportsPath -Filter "component-audit-*.json" -ErrorAction SilentlyContinue | 
    Sort-Object LastWriteTime -Descending

if ($auditFiles.Count -eq 0) {
    Write-Host "❌ No component audit files found" -ForegroundColor Red
    exit 1
}

$latestAudit = $auditFiles | Select-Object -First 1
Write-Host "Latest Audit File: $($latestAudit.Name)" -ForegroundColor Cyan
Write-Host ""

try {
    $audit = Get-Content $latestAudit.FullName -Raw | ConvertFrom-Json
    
    Write-Host "Audit Structure:" -ForegroundColor Yellow
    Write-Host "  Has summary: " -NoNewline
    $hasSummary = $audit.PSObject.Properties.Name -contains 'summary'
    Write-Host $hasSummary -ForegroundColor $(if ($hasSummary) { 'Green' } else { 'Red' })
    
    Write-Host "  Has components: " -NoNewline
    $hasComponents = $audit.PSObject.Properties.Name -contains 'components'
    Write-Host $hasComponents -ForegroundColor $(if ($hasComponents) { 'Green' } else { 'Red' })
    
    Write-Host "  Properties: " -NoNewline
    Write-Host ($audit.PSObject.Properties.Name -join ', ') -ForegroundColor Cyan
    Write-Host ""
    
    if ($audit.summary) {
        Write-Host "Summary:" -ForegroundColor Yellow
        Write-Host "  OK: " -NoNewline
        Write-Host $audit.summary.ok -ForegroundColor Green
        Write-Host "  Total: " -NoNewline
        Write-Host $audit.summary.total -ForegroundColor Cyan
        Write-Host "  Percentage: " -NoNewline
        Write-Host "$($audit.summary.percentage)%" -ForegroundColor Yellow
        Write-Host "  Warn: " -NoNewline
        Write-Host $audit.summary.warn -ForegroundColor $(if ($audit.summary.warn -gt 0) { 'Yellow' } else { 'Green' })
        Write-Host "  Fail: " -NoNewline
        Write-Host $audit.summary.fail -ForegroundColor $(if ($audit.summary.fail -gt 0) { 'Red' } else { 'Green' })
        Write-Host ""
        
        # Calculate health score
        if ($audit.summary.total -gt 0) {
            $healthScore = $audit.summary.ok / $audit.summary.total
            Write-Host "Health Score: " -NoNewline
            Write-Host "$([math]::Round($healthScore * 100, 2))%" -ForegroundColor $(if ($healthScore -ge 0.95) { 'Green' } else { 'Yellow' })
            Write-Host "  Required for PHASE_1: ≥95%" -ForegroundColor Gray
            Write-Host "  Current: $([math]::Round($healthScore * 100, 2))%" -ForegroundColor $(if ($healthScore -ge 0.95) { 'Green' } else { 'Yellow' })
        }
    }
    
    if ($audit.components) {
        Write-Host ""
        Write-Host "Component Status Check:" -ForegroundColor Yellow
        $errorComponents = $audit.components | Where-Object { 
            $_.Status -eq "ERROR" -or $_.LastResult -eq "ERROR" 
        }
        
        if ($errorComponents.Count -eq 0) {
            Write-Host "  ✅ No ERROR components found" -ForegroundColor Green
        } else {
            Write-Host "  ❌ Found $($errorComponents.Count) ERROR component(s):" -ForegroundColor Red
            foreach ($comp in $errorComponents) {
                Write-Host "    - $($comp.Component): $($comp.Status) / $($comp.LastResult)" -ForegroundColor Red
            }
        }
    }
    
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host " ✅ Check Complete" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host ""
    
} catch {
    Write-Host "❌ Failed to parse audit file: $_" -ForegroundColor Red
    exit 1
}

