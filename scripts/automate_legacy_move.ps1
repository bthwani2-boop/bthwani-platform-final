# Legacy Files Automation Script
# Automatically moves legacy files to legacy/ directory

param(
    [string]$TargetPath = ".",
    [switch]$DryRun,
    [switch]$Force,
    [string]$LogFile = "logs/legacy_move_$(Get-Date -Format 'yyyyMMdd_HHmmss').log"
)

# Legacy file patterns
$LegacyPatterns = @(
    'backup',
    'old',
    'temp',
    'copy',
    'bak',
    'archive',
    'deprecated',
    '_v\d+',
    '_version',
    '_backup',
    '_old',
    '_temp',
    '_copy',
    '_bak'
)

$ExcludedPaths = @(
    'node_modules',
    '.git',
    '.next',
    '.expo',
    'dist',
    'build',
    '.cursor',
    'legacy',
    '.pnpm',
    'coverage'
)

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] [$Level] $Message"
    Write-Host $logMessage
    if ($LogFile) {
        $logMessage | Out-File -FilePath $LogFile -Append -Encoding UTF8
    }
}

function Test-LegacyPattern {
    param([string]$FileName)
    foreach ($pattern in $LegacyPatterns) {
        if ($FileName -match $pattern) {
            return $true
        }
    }
    return $false
}

function Test-ExcludedPath {
    param([string]$Path)
    foreach ($exclude in $ExcludedPaths) {
        if ($Path -match $exclude) {
            return $true
        }
    }
    return $false
}

function Move-ToLegacy {
    param([string]$SourcePath, [string]$FileName)

    $relativePath = $SourcePath.Replace((Get-Location), "").TrimStart("\")
    $legacyPath = Join-Path "legacy" $relativePath
    $legacyFullPath = Join-Path $legacyPath $FileName

    # Create legacy directory if it doesn't exist
    if (-not (Test-Path $legacyPath)) {
        if ($DryRun) {
            Write-Log "DRY RUN: Would create directory: $legacyPath"
        } else {
            New-Item -ItemType Directory -Path $legacyPath -Force | Out-Null
            Write-Log "Created directory: $legacyPath"
        }
    }

    # Move the file
    if ($DryRun) {
        Write-Log "DRY RUN: Would move '$SourcePath\$FileName' to '$legacyFullPath'"
    } else {
        try {
            Move-Item -Path (Join-Path $SourcePath $FileName) -Destination $legacyFullPath -Force
            Write-Log "Moved: '$SourcePath\$FileName' -> '$legacyFullPath'"
        } catch {
            Write-Log "ERROR: Failed to move '$SourcePath\$FileName': $($_.Exception.Message)" "ERROR"
        }
    }
}

function Scan-And-MoveLegacy {
    param([string]$Path = ".")

    Write-Log "Starting legacy file scan in: $Path"

    $legacyFiles = @()

    # Scan for legacy files
    Get-ChildItem -Path $Path -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
        if (-not (Test-ExcludedPath $_.FullName)) {
            if (Test-LegacyPattern $_.Name) {
                $legacyFiles += $_
            }
        }
    }

    Write-Log "Found $($legacyFiles.Count) legacy files"

    foreach ($file in $legacyFiles) {
        $relativePath = Split-Path $file.FullName -Parent
        Move-ToLegacy -SourcePath $relativePath -FileName $file.Name
    }

    return $legacyFiles.Count
}

# Main execution
Write-Log "=== Legacy Files Automation Script ==="
Write-Log "Target Path: $TargetPath"
Write-Log "Dry Run: $DryRun"
Write-Log "Force: $Force"
Write-Log "Log File: $LogFile"
Write-Log ""

if ($DryRun) {
    Write-Log "DRY RUN MODE - No actual changes will be made"
    Write-Log ""
}

# Create log directory if needed
$logDir = Split-Path $LogFile -Parent
if ($logDir -and -not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir -Force | Out-Null
}

try {
    $movedCount = Scan-And-MoveLegacy -Path $TargetPath
    Write-Log ""
    Write-Log "Summary:"
    Write-Log "- Legacy files processed: $movedCount"
    Write-Log "- Log saved to: $LogFile"
    Write-Log ""

    if ($DryRun) {
        Write-Log "This was a dry run. Remove -DryRun parameter to execute actual moves."
    } else {
        Write-Log "Legacy file cleanup completed successfully."
    }

} catch {
    Write-Log "FATAL ERROR: $($_.Exception.Message)" "ERROR"
    exit 1
}
