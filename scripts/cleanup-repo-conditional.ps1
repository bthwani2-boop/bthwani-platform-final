# ======================================================
# Conditional Repository Cleanup Script - Phase 2
# ======================================================
# حذف مشروط للملفات القديمة (أكثر من X يوم)
# Conditional deletion of old files (older than X days)
# ======================================================

param(
    [switch]$DryRun,
    [int]$OrchestratorReportsDays = 30,
    [int]$TracesDays = 90,
    [int]$SessionReportsDays = 30,
    [string]$LogFile = "traces/cleanup-conditional-$(Get-Date -Format 'yyyyMMdd_HHmmss').log"
)

$ErrorActionPreference = "Stop"
$RepoRoot = $PSScriptRoot | Split-Path -Parent

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Conditional Repository Cleanup - Phase 2" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($DryRun) {
    Write-Host "🔍 DRY RUN MODE - No files will be deleted" -ForegroundColor Yellow
    Write-Host ""
}

Write-Host "Retention periods:" -ForegroundColor Cyan
Write-Host "  - Orchestrator Reports: $OrchestratorReportsDays days" -ForegroundColor Cyan
Write-Host "  - Traces: $TracesDays days" -ForegroundColor Cyan
Write-Host "  - Session Reports: $SessionReportsDays days" -ForegroundColor Cyan
Write-Host ""

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] [$Level] $Message"
    Write-Host $logMessage
    if ($LogFile) {
        $logDir = Split-Path -Parent $LogFile
        if (-not (Test-Path $logDir)) {
            New-Item -ItemType Directory -Path $logDir -Force | Out-Null
        }
        $logMessage | Out-File -FilePath $LogFile -Append -Encoding UTF8
    }
}

$totalDeleted = 0
$totalSizeDeleted = 0
$cutoffDate = Get-Date

# ======================================================
# 1. Delete old Orchestrator reports
# ======================================================
Write-Log "=== Step 1: Cleaning old Orchestrator reports ===" "INFO"

$reportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
if (Test-Path $reportsDir) {
    $cutoffDate = (Get-Date).AddDays(-$OrchestratorReportsDays)
    Write-Log "Deleting reports older than: $($cutoffDate.ToString('yyyy-MM-dd'))" "INFO"
    
    # Keep active-report.json and cross-layer-audit-log.txt
    $keepFiles = @("active-report.json", "cross-layer-audit-log.txt", "cross-layer-audit-simple.json")
    
    $reportFiles = Get-ChildItem -Path $reportsDir -File -ErrorAction SilentlyContinue | 
        Where-Object { $_.Name -notin $keepFiles }
    
    $oldReports = $reportFiles | Where-Object { $_.LastWriteTime -lt $cutoffDate }
    $reportCount = $oldReports.Count
    $reportSize = ($oldReports | Measure-Object -Property Length -Sum).Sum

    if ($reportCount -gt 0) {
        Write-Log "Found $reportCount old report files ($([math]::Round($reportSize/1MB,2)) MB)" "INFO"
        
        foreach ($file in $oldReports) {
            $age = ((Get-Date) - $file.LastWriteTime).Days
            if ($DryRun) {
                Write-Log "  [DRY RUN] Would delete: $($file.Name) (age: $age days, $([math]::Round($file.Length/1MB,2)) MB)" "INFO"
            } else {
                try {
                    $fileSize = $file.Length
                    Remove-Item -Path $file.FullName -Force
                    $totalDeleted++
                    $totalSizeDeleted += $fileSize
                    Write-Log "  Deleted: $($file.Name) (age: $age days, $([math]::Round($fileSize/1MB,2)) MB)" "INFO"
                } catch {
                    Write-Log "  Failed to delete: $($file.Name) - $($_.Exception.Message)" "ERROR"
                }
            }
        }
    } else {
        Write-Log "No old report files found" "INFO"
    }
} else {
    Write-Log "Directory not found: registry\orchestrator\reports" "WARN"
}

# ======================================================
# 2. Delete old ZIP artifacts (keep only latest)
# ======================================================
Write-Log "=== Step 2: Cleaning old ZIP artifacts ===" "INFO"

$artifactsDir = Join-Path $RepoRoot "artifacts\final-build"
if (Test-Path $artifactsDir) {
    $zipFiles = Get-ChildItem -Path $artifactsDir -File -Filter "*.zip" -ErrorAction SilentlyContinue
    
    if ($zipFiles.Count -gt 1) {
        # Keep only the latest ZIP file
        $latestZip = $zipFiles | Sort-Object LastWriteTime -Descending | Select-Object -First 1
        $oldZips = $zipFiles | Where-Object { $_.FullName -ne $latestZip.FullName }
        
        $zipCount = $oldZips.Count
        $zipSize = ($oldZips | Measure-Object -Property Length -Sum).Sum

        if ($zipCount -gt 0) {
            Write-Log "Found $zipCount old ZIP files ($([math]::Round($zipSize/1MB,2)) MB)" "INFO"
            Write-Log "Keeping latest: $($latestZip.Name)" "INFO"
            
            foreach ($file in $oldZips) {
                if ($DryRun) {
                    Write-Log "  [DRY RUN] Would delete: $($file.Name) ($([math]::Round($file.Length/1MB,2)) MB)" "INFO"
                } else {
                    try {
                        $fileSize = $file.Length
                        Remove-Item -Path $file.FullName -Force
                        $totalDeleted++
                        $totalSizeDeleted += $fileSize
                        Write-Log "  Deleted: $($file.Name) ($([math]::Round($fileSize/1MB,2)) MB)" "INFO"
                    } catch {
                        Write-Log "  Failed to delete: $($file.Name) - $($_.Exception.Message)" "ERROR"
                    }
                }
            }
        }
    } else {
        Write-Log "No old ZIP files to clean (found $($zipFiles.Count) total)" "INFO"
    }
} else {
    Write-Log "Directory not found: artifacts\final-build" "WARN"
}

# ======================================================
# 3. Delete old trace files
# ======================================================
Write-Log "=== Step 3: Cleaning old trace files ===" "INFO"

$tracesDir = Join-Path $RepoRoot "traces"
if (Test-Path $tracesDir) {
    $cutoffDate = (Get-Date).AddDays(-$TracesDays)
    Write-Log "Deleting traces older than: $($cutoffDate.ToString('yyyy-MM-dd'))" "INFO"
    
    $traceFiles = Get-ChildItem -Path $tracesDir -File -Recurse -ErrorAction SilentlyContinue |
        Where-Object { $_.LastWriteTime -lt $cutoffDate }
    
    $traceCount = $traceFiles.Count
    $traceSize = ($traceFiles | Measure-Object -Property Length -Sum).Sum

    if ($traceCount -gt 0) {
        Write-Log "Found $traceCount old trace files ($([math]::Round($traceSize/1MB,2)) MB)" "INFO"
        
        foreach ($file in $traceFiles) {
            $age = ((Get-Date) - $file.LastWriteTime).Days
            $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\')
            if ($DryRun) {
                Write-Log "  [DRY RUN] Would delete: $relativePath (age: $age days, $([math]::Round($file.Length/1MB,2)) MB)" "INFO"
            } else {
                try {
                    $fileSize = $file.Length
                    Remove-Item -Path $file.FullName -Force
                    $totalDeleted++
                    $totalSizeDeleted += $fileSize
                    Write-Log "  Deleted: $relativePath (age: $age days, $([math]::Round($fileSize/1MB,2)) MB)" "INFO"
                } catch {
                    Write-Log "  Failed to delete: $relativePath - $($_.Exception.Message)" "ERROR"
                }
            }
        }
    } else {
        Write-Log "No old trace files found" "INFO"
    }
} else {
    Write-Log "Directory not found: traces" "WARN"
}

# ======================================================
# 4. Delete old session reports
# ======================================================
Write-Log "=== Step 4: Cleaning old session reports ===" "INFO"

$sessionReportsDir = Join-Path $RepoRoot "session-reports"
if (Test-Path $sessionReportsDir) {
    $cutoffDate = (Get-Date).AddDays(-$SessionReportsDays)
    Write-Log "Deleting session reports older than: $($cutoffDate.ToString('yyyy-MM-dd'))" "INFO"
    
    $sessionFiles = Get-ChildItem -Path $sessionReportsDir -File -Recurse -ErrorAction SilentlyContinue |
        Where-Object { $_.LastWriteTime -lt $cutoffDate }
    
    $sessionCount = $sessionFiles.Count
    $sessionSize = ($sessionFiles | Measure-Object -Property Length -Sum).Sum

    if ($sessionCount -gt 0) {
        Write-Log "Found $sessionCount old session report files ($([math]::Round($sessionSize/1MB,2)) MB)" "INFO"
        
        foreach ($file in $sessionFiles) {
            $age = ((Get-Date) - $file.LastWriteTime).Days
            $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\')
            if ($DryRun) {
                Write-Log "  [DRY RUN] Would delete: $relativePath (age: $age days, $([math]::Round($file.Length/1MB,2)) MB)" "INFO"
            } else {
                try {
                    $fileSize = $file.Length
                    Remove-Item -Path $file.FullName -Force
                    $totalDeleted++
                    $totalSizeDeleted += $fileSize
                    Write-Log "  Deleted: $relativePath (age: $age days, $([math]::Round($fileSize/1MB,2)) MB)" "INFO"
                } catch {
                    Write-Log "  Failed to delete: $relativePath - $($_.Exception.Message)" "ERROR"
                }
            }
        }
    } else {
        Write-Log "No old session report files found" "INFO"
    }
} else {
    Write-Log "Directory not found: session-reports" "WARN"
}

# ======================================================
# Summary
# ======================================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Cleanup Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if ($DryRun) {
    Write-Host "🔍 DRY RUN - No files were actually deleted" -ForegroundColor Yellow
} else {
    Write-Host "✅ Deleted $totalDeleted files" -ForegroundColor Green
    Write-Host "💾 Total size freed: $([math]::Round($totalSizeDeleted/1MB,2)) MB" -ForegroundColor Green
}

Write-Log "=== Cleanup completed ===" "INFO"
Write-Log "Files deleted: $totalDeleted" "INFO"
Write-Log "Size freed: $([math]::Round($totalSizeDeleted/1MB,2)) MB" "INFO"

Write-Host ""
Write-Host "📝 Log saved to: $LogFile" -ForegroundColor Cyan
Write-Host ""
