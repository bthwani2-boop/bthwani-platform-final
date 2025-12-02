# File Classifier Script
# Classifies files based on patterns, location, and content

param(
    [string]$FilePath,
    [string]$TargetPath = ".",
    [switch]$Detailed,
    [string]$OutputFile = "reports/file_classification_$(Get-Date -Format 'yyyyMMdd_HHmmss').csv"
)

# File type patterns
$FileTypePatterns = @{
    'legacy' = @('backup', 'old', 'temp', 'copy', 'bak', 'archive', 'deprecated', '_v\d+', '_version', '_backup', '_old', '_temp', '_copy', '_bak');
    'test' = @('test', 'spec', '\.test\.', '\.spec\.');
    'config' = @('config', '\.config\.', '\.env', '\.json', '\.yaml', '\.yml', '\.toml');
    'documentation' = @('readme', '\.md$', '\.txt$', 'docs', 'guide', 'manual');
    'script' = @('\.ps1$', '\.sh$', '\.bat$', '\.cmd$', '\.py$', '\.js$', '\.ts$');
    'source_code' = @('\.tsx?$', '\.jsx?$', '\.py$', '\.java$', '\.cpp$', '\.c$', '\.cs$');
    'data' = @('\.csv$', '\.json$', '\.xml$', '\.yaml$', '\.yml$', '\.sql$');
    'report' = @('report', 'parity', 'analysis', 'audit', 'summary', 'completion');
    'guard' = @('guard', 'check', 'validate', 'verify');
    'ssoT' = @('master_', 'ia_map', 'traceability', 'screens_catalog', 'runtime_vars');
}

# Location-based classification
$LocationPatterns = @{
    'contracts' = @('contracts/');
    'legacy' = @('legacy/');
    'reports' = @('reports/');
    'scripts' = @('scripts/');
    'docs' = @('docs/');
    'services' = @('services/');
    'apps' = @('apps/');
    'web' = @('web/');
    'dashboards' = @('dashboards/');
}

function Classify-File {
    param(
        [System.IO.FileInfo]$File
    )

    $classification = @{
        FileName = $File.Name;
        FullPath = $File.FullName;
        RelativePath = $File.FullName.Replace((Get-Location).Path, "").TrimStart("\");
        Size = $File.Length;
        Modified = $File.LastWriteTime;
        Types = @();
        Location = "";
        Priority = "normal";
        RecommendedAction = "";
    }

    $fileNameLower = $File.Name.ToLower()
    $relativePathLower = $classification.RelativePath.ToLower()

    # Classify by file type patterns
    foreach ($type in $FileTypePatterns.Keys) {
        foreach ($pattern in $FileTypePatterns[$type]) {
            if ($fileNameLower -match $pattern) {
                if ($classification.Types -notcontains $type) {
                    $classification.Types += $type
                }
            }
        }
    }

    # Classify by location
    foreach ($location in $LocationPatterns.Keys) {
        foreach ($pattern in $LocationPatterns[$location]) {
            if ($relativePathLower -like "*$pattern*") {
                $classification.Location = $location
                break
            }
        }
        if ($classification.Location) { break }
    }

    # Determine priority and recommended action
    if ($classification.Types -contains 'legacy') {
        $classification.Priority = "high"
        $classification.RecommendedAction = "Move to legacy/ directory"
    } elseif ($classification.Types -contains 'report' -and $classification.Location -ne 'reports') {
        $classification.Priority = "medium"
        $classification.RecommendedAction = "Move to reports/ directory"
    } elseif ($classification.Types -contains 'ssoT' -and $classification.Location -ne 'contracts') {
        $classification.Priority = "critical"
        $classification.RecommendedAction = "Move to contracts/ directory"
    } elseif ($classification.Types -contains 'guard' -and $classification.Location -ne 'scripts') {
        $classification.Priority = "medium"
        $classification.RecommendedAction = "Review location - should be in scripts/guards/"
    }

    return $classification
}

function Export-Classification {
    param(
        [array]$Classifications,
        [string]$OutputPath
    )

    $outputDir = Split-Path $OutputPath -Parent
    if ($outputDir -and -not (Test-Path $outputDir)) {
        New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
    }

    $csv = @()
    $csv += "FileName,RelativePath,Types,Location,Priority,RecommendedAction,Size,Modified"

    foreach ($class in $Classifications) {
        $types = $class.Types -join ";"
        $csv += "$($class.FileName),$($class.RelativePath),$types,$($class.Location),$($class.Priority),$($class.RecommendedAction),$($class.Size),$($class.Modified)"
    }

    $csv | Out-File -FilePath $OutputPath -Encoding UTF8
    Write-Host "Classification report saved to: $OutputPath"
}

# Main execution
Write-Host "=== File Classifier ===" -ForegroundColor Cyan
Write-Host ""

$classifications = @()

if ($FilePath) {
    # Classify single file
    if (Test-Path $FilePath) {
        $file = Get-Item $FilePath
        $classification = Classify-File -File $file
        $classifications += $classification

        Write-Host "File: $($file.Name)" -ForegroundColor Yellow
        Write-Host "Types: $($classification.Types -join ', ')"
        Write-Host "Location: $($classification.Location)"
        Write-Host "Priority: $($classification.Priority)"
        Write-Host "Recommended Action: $($classification.RecommendedAction)"
    } else {
        Write-Host "File not found: $FilePath" -ForegroundColor Red
        exit 1
    }
} else {
    # Classify all files in target path
    Write-Host "Scanning files in: $TargetPath" -ForegroundColor Yellow
    Write-Host ""

    $excludedPaths = @('node_modules', '.git', '.next', '.expo', 'dist', 'build', '.cursor', '.pnpm', 'coverage')

    Get-ChildItem -Path $TargetPath -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
        $shouldExclude = $false
        foreach ($exclude in $excludedPaths) {
            if ($_.FullName -like "*\$exclude\*") {
                $shouldExclude = $true
                break
            }
        }

        if (-not $shouldExclude) {
            $classification = Classify-File -File $_
            $classifications += $classification

            if ($Detailed) {
                Write-Host "$($_.Name) -> Types: $($classification.Types -join ', '), Location: $($classification.Location), Priority: $($classification.Priority)"
            }
        }
    }

    Write-Host ""
    Write-Host "Total files classified: $($classifications.Count)" -ForegroundColor Green
}

# Export to CSV
if ($OutputFile) {
    Export-Classification -Classifications $classifications -OutputPath $OutputFile
}

# Summary statistics
if ($classifications.Count -gt 0) {
    Write-Host ""
    Write-Host "=== Summary ===" -ForegroundColor Cyan
    
    $byType = @{}
    $byLocation = @{}
    $byPriority = @{}

    foreach ($class in $classifications) {
        foreach ($type in $class.Types) {
            if (-not $byType[$type]) { $byType[$type] = 0 }
            $byType[$type]++
        }
        if ($class.Location) {
            if (-not $byLocation[$class.Location]) { $byLocation[$class.Location] = 0 }
            $byLocation[$class.Location]++
        }
        if (-not $byPriority[$class.Priority]) { $byPriority[$class.Priority] = 0 }
        $byPriority[$class.Priority]++
    }

    Write-Host "By Type:"
    foreach ($type in $byType.Keys | Sort-Object) {
        Write-Host "  $type : $($byType[$type])"
    }

    Write-Host "By Location:"
    foreach ($location in $byLocation.Keys | Sort-Object) {
        Write-Host "  $location : $($byLocation[$location])"
    }

    Write-Host "By Priority:"
    foreach ($priority in $byPriority.Keys | Sort-Object) {
        Write-Host "  $priority : $($byPriority[$priority])"
    }
}
